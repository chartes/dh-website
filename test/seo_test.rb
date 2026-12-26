# Garde-fou du référencement. Contrôle le site CONSTRUIT, pas les sources :
#
#   hugo --minify && ruby test/seo_test.rb
#
# Le dossier contrôlé est `public/`, ou celui donné par la variable SITE_DIR.
# Lancé par .github/workflows/hugo.yml avant la mise en ligne : un échec la bloque.
require "minitest/autorun"
require "cgi"
require "json"
require "uri"

class SeoTest < Minitest::Test
  ROOT = File.expand_path("..", __dir__)
  SITE = File.expand_path(ENV.fetch("SITE_DIR", "public"), ROOT)
  BASE_URL = File.read(File.join(ROOT, "hugo.toml"), encoding: "UTF-8")[/^baseURL\s*=\s*"([^"]+)"/, 1]

  Page = Struct.new(:url, :html) do
    def noindex?
      html.match?(/<meta name=["']?robots["']? content=["']?[^>]*noindex/)
    end

    def redirect?
      html.match?(/http-equiv=["']?refresh/)
    end

    def title
      CGI.unescapeHTML(html[%r{<title>(.*?)</title>}m, 1].to_s)
    end

    def description
      attribute(/<meta name=["']?description["']? content=/)
    end

    def canonical
      attribute(/<link rel=["']?canonical["']? href=/)
    end

    # Valeur d'attribut avec ou sans guillemets : `hugo --minify` retire les inutiles.
    def attribute(prefix)
      match = html.match(/#{prefix}(?:"([^"]*)"|'([^']*)'|([^\s>]+))/)
      match && CGI.unescapeHTML(match.captures.compact.first.to_s)
    end
  end

  def self.pages
    @pages ||= Dir.glob("**/*.html", base: SITE).map do |file|
      url = "/" + file.dup.force_encoding("UTF-8").unicode_normalize(:nfc).sub(/index\.html\z/, "")
      Page.new(url, File.read(File.join(SITE, file), encoding: "UTF-8"))
    end
  end

  def pages

    self.class.pages

  end

  def content_pages
    pages.reject(&:redirect?)
  end

  def indexable_pages
    content_pages.reject(&:noindex?)
  end

  def sitemap_urls
    File.read(File.join(SITE, "sitemap.xml"), encoding: "UTF-8")
        .scan(%r{<loc>(.*?)</loc>}).map { |(url)| CGI.unescapeHTML(url) }
  end

  def file_for(path)
    path = URI::DEFAULT_PARSER.unescape(path).force_encoding("UTF-8")
    candidate = File.join(SITE, path)
    candidate = File.join(candidate, "index.html") if path.end_with?("/") || File.directory?(candidate)
    candidate
  end

  def setup
    skip_message = "Site introuvable dans #{SITE} : lancer d'abord `hugo --minify`."
    flunk(skip_message) unless File.exist?(File.join(SITE, "index.html"))
  end

  def test_sitemap_urls_are_absolute_and_exist
    refute_empty sitemap_urls
    relative = sitemap_urls.reject { |url| url.start_with?(BASE_URL) }
    assert_empty relative.first(5), "URL de sitemap hors de #{BASE_URL} (`baseURL` écrasée dans config/_default/ ?)"

    missing = sitemap_urls.reject { |url| File.exist?(file_for(url.delete_prefix(BASE_URL.chomp("/")))) }
    assert_empty missing, "URL de sitemap sans page correspondante"
  end

  def test_sitemap_lists_every_indexable_page
    listed = sitemap_urls.map { |url| URI::DEFAULT_PARSER.unescape(url).force_encoding("UTF-8") }
    expected = indexable_pages.map { |page| BASE_URL.chomp("/") + page.url }
                              .reject { |url| url.match?(%r{/page/\d+/\z}) }
    assert_empty expected - listed, "pages indexables absentes du sitemap"
    assert_empty listed - expected, "pages du sitemap non indexables"
  end

  def test_robots_txt_announces_the_sitemap
    robots = File.read(File.join(SITE, "robots.txt"), encoding: "UTF-8")
    assert_includes robots, "Sitemap: #{BASE_URL}sitemap.xml"
    refute_match(%r{^Disallow:\s*/\s*$}, robots)
  end

  def test_home_keeps_search_console_token_and_favicon
    home = pages.find { |page| page.url == "/" }
    assert_match(/<meta name=["']?google-site-verification["']? content=["']?[\w-]{20,}/, home.html)

    icon = home.attribute(/<link rel=["']?icon["']? href=/)
    refute_nil icon, "favicon non déclaré"
    assert File.file?(File.join(SITE, icon)), "favicon introuvable : #{icon}"
  end

  def test_canonical_points_to_the_page_itself
    wrong = indexable_pages.reject do |page|
      URI::DEFAULT_PARSER.unescape(page.canonical.to_s).force_encoding("UTF-8") == BASE_URL.chomp("/") + page.url
    end
    assert_empty wrong.map { |page| [page.url, page.canonical] }
  end

  def test_titles_and_descriptions_are_present_and_unique
    %i[title description].each do |field|
      groups = indexable_pages.group_by(&field)
      assert_empty (groups[nil].to_a + groups[""].to_a).map(&:url), "#{field} manquant"
      duplicates = groups.select { |_, list| list.size > 1 }.transform_values { |list| list.map(&:url) }
      assert_empty duplicates, "#{field} partagé par plusieurs pages"
    end
  end

  def test_no_placeholder_text
    offenders = content_pages.select { |page| page.html.match?(/lorem ipsum|ceci est une description/i) }
    assert_empty offenders.map(&:url), "texte de démonstration en ligne"

    drafts = indexable_pages.select { |page| page.html.match?(/À compléter\s*:/) }
    assert_empty drafts.map(&:url), "page incomplète proposée aux moteurs : ajouter `noindex: true`"
  end

  def test_internal_links_resolve
    broken = Hash.new { |hash, key| hash[key] = [] }
    content_pages.each do |page|
      base = URI.join(BASE_URL, URI::DEFAULT_PARSER.escape(page.url))
      page.html.scan(/<a\s[^>]*?href=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/) do |captures|
        href = CGI.unescapeHTML(captures.compact.first.to_s)
        next if href.empty? || href.start_with?("#", "mailto:", "tel:", "javascript:", "data:")

        begin
          target = URI.join(base, href.ascii_only? ? href : URI::DEFAULT_PARSER.escape(href))
        rescue URI::InvalidURIError
          next
        end
        next unless target.to_s.start_with?(BASE_URL)

        broken[target.path] << page.url unless File.exist?(file_for(target.path))
      end
    end
    assert_empty broken.transform_values { |list| list.uniq.first(3) }, "liens internes cassés"
  end

  def test_structured_data_is_valid_json_without_email
    indexable_pages.each do |page|
      raw = page.html[%r{<script type=["']?application/ld\+json["']?>(.*?)</script>}m, 1]
      refute_nil raw, "JSON-LD absent de #{page.url}"
      assert_equal "https://schema.org", JSON.parse(raw)["@context"], page.url
      refute_match(/[\w.+-]+@[\w-]+\.\w+/, raw, "adresse courriel en clair dans #{page.url}")
    end
  end
end

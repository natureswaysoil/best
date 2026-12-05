import { GetStaticProps, GetStaticPaths } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import BlogImage from '../../components/BlogImage';
import BlogMarkdown from '../../components/BlogMarkdown';
import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { GUIDE_CTA, GUIDE_IMAGE } from '../../data/guides';
import { 
  getAllBlogArticles, 
  getBlogArticleBySlug, 
  getRelatedArticles, 
  BlogArticle 
} from '../../data/blog';

interface BlogArticlePageProps {
  article: BlogArticle;
  relatedArticles: BlogArticle[];
}

export default function BlogArticlePage({ article, relatedArticles }: BlogArticlePageProps) {
  const [readingProgress, setReadingProgress] = useState(0);

  useEffect(() => {
    const updateReadingProgress = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (window.scrollY / totalHeight) * 100;
      setReadingProgress(Math.min(100, Math.max(0, progress)));
    };

    window.addEventListener('scroll', updateReadingProgress);
    return () => window.removeEventListener('scroll', updateReadingProgress);
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const SITE = 'https://www.natureswaysoil.com';
  const articleUrl = `${SITE}/blog/${article.slug}`;
  // Featured image files don't exist yet; use the related product photo so
  // og:image and structured data never point at a 404.
  const shareImage = `${SITE}${GUIDE_IMAGE[article.slug] ?? '/images/hero-poster.jpg'}`;
  const modified = article.updatedAt || article.publishedAt;
  const cta = GUIDE_CTA[article.slug] ?? { href: '/shop', button: 'Shop lawn and soil products' };

  return (
    <Layout>
      <Head>
        <title>{`${article.seoTitle || article.title} | Nature's Way Soil`}</title>
        <meta 
          name="description" 
          content={article.seoDescription || article.excerpt}
        />
        <meta property="og:title" content={article.title} />
        <meta property="og:description" content={article.excerpt} />
        <meta property="og:image" content={shareImage} />
        <meta property="og:url" content={articleUrl} />
        <meta property="article:modified_time" content={modified} />
        <meta property="og:type" content="article" />
        <meta property="article:author" content={article.author} />
        <meta property="article:published_time" content={article.publishedAt} />
        <meta property="article:section" content={article.category} />
        {article.tags.map(tag => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}
        <link rel="canonical" href={`https://www.natureswaysoil.com/blog/${article.slug}`} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "headline": article.title,
            "description": article.seoDescription || article.excerpt,
            "datePublished": article.publishedAt,
            "dateModified": modified,
            "image": shareImage,
            "url": `https://www.natureswaysoil.com/blog/${article.slug}`,
            "author": {
              "@type": "Organization",
              "name": "Nature's Way Soil",
              "url": "https://www.natureswaysoil.com"
            },
            "publisher": {
              "@type": "Organization",
              "@id": "https://www.natureswaysoil.com/#organization",
              "name": "Nature's Way Soil",
              "url": "https://www.natureswaysoil.com"
            },
            "mainEntityOfPage": {
              "@type": "WebPage",
              "@id": `https://www.natureswaysoil.com/blog/${article.slug}`
            },
            "keywords": article.tags.join(', ')
          })}}
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={article.title} />
        <meta name="twitter:description" content={article.seoDescription || article.excerpt} />
        <meta name="twitter:image" content={shareImage} />
        <meta name="twitter:site" content="@natureswaysoil" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE}/` },
              { "@type": "ListItem", "position": 2, "name": "Guides", "item": `${SITE}/blog` },
              { "@type": "ListItem", "position": 3, "name": article.title, "item": articleUrl },
            ],
          })}}
        />

      </Head>

      {/* Reading Progress Bar */}
      <div 
        className="fixed top-0 left-0 h-1 bg-nature-green-600 z-50 transition-all duration-150"
        style={{ width: `${readingProgress}%` }}
      />

      <article className="bg-white">
        {/* Hero Section with Video/Image */}
        <div className="relative bg-gradient-to-b from-gray-900 to-gray-700 text-white overflow-hidden">
          <div className="absolute inset-0"><BlogImage src={GUIDE_IMAGE[article.slug] ?? article.featuredImage} alt={article.title} className="object-cover opacity-40" /></div>
          
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            {/* Breadcrumb */}
            <nav className="mb-8">
              <ol className="flex items-center space-x-2 text-sm">
                <li><Link href="/" className="hover:text-nature-green-300">Home</Link></li>
                <li className="text-gray-300">/</li>
                <li><Link href="/blog" className="hover:text-nature-green-300">Blog</Link></li>
                <li className="text-gray-300">/</li>
                <li className="text-nature-green-300">{article.category}</li>
              </ol>
            </nav>

            {/* Article Meta */}
            <div className="mb-6">
              <span className="inline-block px-3 py-1 bg-nature-green-600 text-white text-sm font-semibold rounded-full mb-4">
                {article.category}
              </span>
              <div className="flex items-center space-x-4 text-gray-300 text-sm">
                <span>By {article.author}</span>
                <span>•</span>
                <time dateTime={article.publishedAt}>
                  {formatDate(article.publishedAt)}
                </time>
                {article.updatedAt && article.updatedAt !== article.publishedAt && (
                  <span className="ml-2">· Updated <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time></span>
                )}
                <span>•</span>
                <span>{article.readTime} min read</span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              {article.title}
            </h1>

            {/* Excerpt */}
            <p className="text-xl text-gray-200 leading-relaxed max-w-3xl">
              {article.excerpt}
            </p>
          </div>
        </div>

        {/* Article Content */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="prose prose-lg max-w-none">
            <BlogMarkdown content={article.content} title={article.title} />
          </div>

          {/* Tags */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-block px-3 py-1 bg-nature-green-100 text-nature-green-600 text-sm font-medium rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Author Bio */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-nature-green-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">🌱</span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{article.author}</h3>
                <p className="text-gray-600 mt-1">
                  Written by the team at Nature&apos;s Way Soil, a family farm in Snow Hill, North Carolina
                  that makes liquid fertilizers, biochar and living compost.
                </p>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-12 bg-nature-green-50 rounded-2xl p-8 text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to put this into practice?
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Made on our family farm in Snow Hill, NC. Save 15% on your first direct order.
            </p>
            <Link
              href={cta.href}
              className="inline-flex items-center px-6 py-3 bg-nature-green-600 text-white font-semibold rounded-lg hover:bg-nature-green-700 transition-colors"
            >
              {cta.button}
              <svg 
                className="ml-2 w-5 h-5" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6H19M9 19a2 2 0 11-4 0 2 2 0 014 0zM20 19a2 2 0 11-4 0 2 2 0 014 0z" 
                />
              </svg>
            </Link>
          </div>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div className="bg-gray-50 py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
                Related Articles
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {relatedArticles.map((relatedArticle) => (
                  <article
                    key={relatedArticle.id}
                    className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                  >
                    <div className="relative h-48 bg-gray-200">
                      <BlogImage src={relatedArticle.featuredImage} alt={relatedArticle.title} className="object-cover" />
                    </div>
                    <div className="p-6">
                      <span className="inline-block px-3 py-1 text-xs font-semibold text-nature-green-600 bg-nature-green-100 rounded-full mb-3">
                        {relatedArticle.category}
                      </span>
                      <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                        <Link 
                          href={`/blog/${relatedArticle.slug}`}
                          className="hover:text-nature-green-600 transition-colors"
                        >
                          {relatedArticle.title}
                        </Link>
                      </h3>
                      <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                        {relatedArticle.excerpt}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{formatDate(relatedArticle.publishedAt)}</span>
                        <span>{relatedArticle.readTime} min read</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}
      </article>
    </Layout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const articles = getAllBlogArticles();
  const paths = articles.map((article) => ({
    params: { slug: article.slug },
  }));

  return {
    paths,
    fallback: 'blocking',
  };
};

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const slug = params?.slug as string;
  const article = getBlogArticleBySlug(slug);

  if (!article) {
    return {
      notFound: true,
    };
  }

  const relatedArticles = getRelatedArticles(article, 3);

  return {
    props: {
      article,
      relatedArticles,
    },
    revalidate: 3600, // Revalidate every hour
  };
};

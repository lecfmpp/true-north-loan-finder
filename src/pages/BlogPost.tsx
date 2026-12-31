import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, User, Share2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { supabase } from "@/integrations/supabase/client";
import OptimizedImage from "@/components/OptimizedImage";
import DOMPurify from 'dompurify';
import { getSsrBlogPost } from "@/lib/ssr-data";
import { previewPosts } from "@/lib/preview-posts";

const TEAM_AUTHOR = "True North Team";
const AUTHOR_JOB_TITLE = "Business Loan Specialist";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  author: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  featured_image_url?: string;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string[];
  reading_time?: number;
}

/** Strip tags and decode the few entities that appear in stored post HTML. */
const toPlainText = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Pull question/answer pairs out of a post so we can emit FAQPage schema.
 *
 * Supports both shapes used in the content: the `tn-faq` accordion
 * (<details><summary>Q</summary>A</details>) and the older prose form of a
 * question-shaped <h3> followed by a paragraph. Returns [] when a post has no
 * FAQ, so no schema is emitted for it.
 */
const extractFaqs = (html: string): { question: string; answer: string }[] => {
  const patterns = [
    /<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi,
    /<h3[^>]*>([^<]*\?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi,
  ];

  for (const pattern of patterns) {
    const found: { question: string; answer: string }[] = [];
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(html)) !== null) {
      const question = toPlainText(match[1]);
      const answer = toPlainText(match[2]);
      if (question && answer) found.push({ question, answer });
    }
    // Prefer the accordion form when present; fall back to the prose form.
    if (found.length) return found.slice(0, 10);
  }
  return [];
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  // Preloaded at build time for prerendering; always undefined in the browser,
  // where the effect below fetches as usual.
  const ssrPost = getSsrBlogPost(slug);
  const [post, setPost] = useState<BlogPost | null>(ssrPost ?? null);
  const [loading, setLoading] = useState(!ssrPost);
  const [notFound, setNotFound] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) return;

      // Pull request previews: a post awaiting approval is not in the database.
      const draft = previewPosts.find((p) => p.slug === slug);
      if (draft) {
        setPost(draft);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('slug', slug)
          .eq('status', 'published')
          .single();

        if (error) {
          if (error.code === 'PGRST116') {
            setNotFound(true);
          } else {
            throw error;
          }
        } else {
          setPost(data);
        }
      } catch (error) {
        console.error('Error fetching blog post:', error);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug]);

  // Normalize and enhance images inside the HTML content
  useEffect(() => {
    if (!post) return;
    const container = contentRef.current;
    if (!container) return;
    const imgs = container.querySelectorAll('img');
    imgs.forEach((img) => {
      const original = img.getAttribute('src') || '';
      let finalSrc = original;
      if (original && !original.startsWith('http') && !original.startsWith('/')) {
        if (original.startsWith('lovable-uploads/')) {
          finalSrc = `/${original}`;
        } else if (original.startsWith('blog-images/')) {
          const { data } = supabase.storage
            .from('blog-images')
            .getPublicUrl(original.replace(/^blog-images\//, ''));
          finalSrc = data.publicUrl;
        }
      }
      if (finalSrc !== original) img.setAttribute('src', finalSrc);
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
      img.onerror = () => { img.setAttribute('src', '/placeholder.svg'); };
      img.classList.add('max-w-full', 'h-auto', 'rounded');
      if (!img.getAttribute('alt')) img.setAttribute('alt', `${post.title} image`);
    });
  }, [post]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        {/* The post itself hasn't loaded, but the slug is known from the route,
            so at least emit a self-referential canonical instead of inheriting
            the home page's. Full metadata is set once the post resolves. */}
        <SEOHead canonicalUrl={`https://truenorthbusinessloan.ca/blog/${slug}`} />
        <Header />
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="h-8 bg-muted rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-muted rounded w-1/2 mb-8"></div>
              <div className="space-y-4">
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl font-bold text-primary mb-4">Post Not Found</h1>
            <p className="text-muted-foreground mb-8">The blog post you're looking for doesn't exist.</p>
            <Button asChild variant="outline">
              <Link to="/blog">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Blog
              </Link>
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!post) return null;

  // SEO data
  const currentUrl = `https://truenorthbusinessloan.ca/blog/${post.slug}`;
  const seoTitle = post.meta_title || `${post.title} | True North Business Loan`;
  // Covers committed with the post are site-relative; share tags need the full URL.
  const coverUrl = post.featured_image_url?.startsWith('/')
    ? `https://truenorthbusinessloan.ca${post.featured_image_url}`
    : post.featured_image_url;
  const seoDescription = post.meta_description || post.excerpt || post.title;
  const seoKeywords = post.meta_keywords || [...post.tags, 'business loans canada', 'small business financing'];
  
  // A named person as author is an E-E-A-T signal; legacy posts signed by the
  // team keep the Organization form.
  const isTeamAuthor = !post.author || post.author === TEAM_AUTHOR;
  const authorSchema = isTeamAuthor
    ? {
        "@type": "Organization",
        "name": post.author,
        "url": "https://truenorthbusinessloan.ca"
      }
    : {
        "@type": "Person",
        "name": post.author,
        "jobTitle": AUTHOR_JOB_TITLE,
        "worksFor": {
          "@type": "Organization",
          "name": "True North Business Loan",
          "url": "https://truenorthbusinessloan.ca"
        }
      };

  // Structured data for article
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": post.title,
    "description": seoDescription,
    "image": coverUrl || "https://truenorthbusinessloan.ca/lovable-uploads/e80bb666-2b36-4875-bd9f-78f3e944d749.png",
    "author": authorSchema,
    "publisher": {
      "@type": "Organization",
      "name": "True North Business Loan",
      "logo": {
        "@type": "ImageObject",
        "url": "https://truenorthbusinessloan.ca/lovable-uploads/eae8a3b3-6d86-4fe4-9e17-17b808de0d2e.png"
      }
    },
    "datePublished": post.created_at,
    "dateModified": post.updated_at,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": currentUrl
    },
    "keywords": seoKeywords.join(', '),
    "articleSection": "Business Financing",
    "wordCount": post.reading_time ? post.reading_time * 200 : undefined
  };

  // Posts that contain a Q&A section also get FAQPage schema, which is what
  // search engines use for rich results and what answer engines quote. Needs
  // at least two pairs to be worth emitting.
  const faqs = extractFaqs(post.content || '');
  const faqSchema = faqs.length >= 2 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(({ question, answer }) => ({
      "@type": "Question",
      "name": question,
      "acceptedAnswer": { "@type": "Answer", "text": answer }
    }))
  } : null;

  // Breadcrumb trail for this deep page: Home → Blog → post.
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://truenorthbusinessloan.ca" },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://truenorthbusinessloan.ca/blog" },
      { "@type": "ListItem", "position": 3, "name": post.title, "item": currentUrl }
    ]
  };

  // An array of schema objects in one JSON-LD block is valid and supported.
  const pageSchema = faqSchema
    ? [structuredData, faqSchema, breadcrumbSchema]
    : [structuredData, breadcrumbSchema];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords={seoKeywords}
        canonicalUrl={currentUrl}
        ogType="article"
        ogImage={coverUrl}
        article={{
          author: post.author,
          publishedTime: post.created_at,
          modifiedTime: post.updated_at,
          section: "Business Financing",
          tags: post.tags
        }}
        structuredData={pageSchema}
      />
      <Header />
      
      <article className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {/* Back Button */}
            <Button asChild variant="ghost" className="mb-8">
              <Link to="/blog">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Blog
              </Link>
            </Button>

            {/* Featured Image */}
            {post.featured_image_url && (
              <OptimizedImage
                src={(() => {
                  const url = post.featured_image_url || '';
                  if (!url) return '/placeholder.svg';
                  if (url.startsWith('http') || url.startsWith('/')) return url;
                  if (url.startsWith('lovable-uploads/')) return `/${url}`;
                  if (url.startsWith('blog-images/')) {
                    const { data } = supabase.storage
                      .from('blog-images')
                      .getPublicUrl(url.replace(/^blog-images\//, ''));
                    return data.publicUrl;
                  }
                  return url;
                })()}
                alt={post.excerpt ? `${post.title}: ${post.excerpt}` : post.title}
                className="w-full h-64 md:h-96 rounded-lg mb-8"
                priority
              />
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-6">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>

            {/* Author and Meta Info */}
            <div className="flex items-center justify-between border-b border-border pb-6 mb-8">
              <div className="flex items-center space-x-6 text-muted-foreground">
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-2" />
                  <span className="font-medium">{post.author}</span>
                  {!isTeamAuthor && (
                    <span className="ml-1 text-sm">· {AUTHOR_JOB_TITLE}</span>
                  )}
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  <span>{formatDate(post.created_at)}</span>
                </div>
                {post.reading_time && (
                  <div className="flex items-center">
                    <span>{post.reading_time} min read</span>
                  </div>
                )}
              </div>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>

            {/* Content Container with new blog-content styling */}
            <div className="blog-content" ref={contentRef}>
              {/* Main title as H1 for proper heading hierarchy */}
              <h1>{post.title}</h1>
              {/* DOMPurify needs a DOM, so it is unavailable while prerendering
                  in Node. The build sanitizes the content before injecting it
                  (see prerender.js), and the browser sanitizes again here on
                  hydration — so the markup is sanitized on both paths. */}
              <div
                dangerouslySetInnerHTML={{
                  __html:
                    typeof DOMPurify.sanitize === 'function'
                      ? DOMPurify.sanitize(post.content)
                      : post.content,
                }}
              />
            </div>

            {/* CTA Section */}
            <div className="mt-16 p-8 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-lg text-center">
              <h3 className="text-2xl font-bold font-sans text-primary mb-4">
                Ready to Get Started?
              </h3>
              <p className="text-muted-foreground font-serif mb-6">
                Use our Business Loan Estimator to see what financing options are available for your business.
              </p>
              <Button asChild variant="cta" size="lg">
                <Link to="/loan-estimator">Get My Loan Estimate</Link>
              </Button>
            </div>

          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
};

export default BlogPost;
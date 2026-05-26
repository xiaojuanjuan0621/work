'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import styles from './articles.module.css';

// Rich Mock Blog Data
const MOCK_ARTICLES = [
  {
    id: 'mock-a1',
    title: '使用 Next.js App Router 打造极致性能网站的最佳实践',
    summary: '深入探讨 React Server Components 的生命周期、数据获取缓存机制以及搭配 CSS Modules 时的样式首屏渲染优化技巧。',
    created_at: '2026-05-20T08:00:00.000Z',
    read_time: 6,
    tags: ['Next.js', 'React', 'Performance']
  },
  {
    id: 'mock-a2',
    title: '深入浅出 Supabase：独立开发者的全栈数据库武器',
    summary: '从 PostgreSQL 底层机制切入，详解如何利用 Supabase Auth 进行第三方登录，以及通过行级安全策略（RLS）构建稳固的 API 防线。',
    created_at: '2026-05-15T08:00:00.000Z',
    read_time: 8,
    tags: ['Supabase', 'Postgres', 'Security']
  },
  {
    id: 'mock-a3',
    title: 'CSS Modules 还是 Tailwind CSS？我的样式方案选型思考',
    summary: '对当今前端最为主流的两大 CSS 编写范式进行全方位比对，分析它们在代码复用性、打包体积、首屏性能及动态主题定制上的优劣。',
    created_at: '2026-05-02T12:00:00.000Z',
    read_time: 5,
    tags: ['CSS', 'Vanilla CSS', 'Tailwind']
  }
];

const CATEGORIES = [
  { id: 'all', name: '全部' },
  { id: 'next', name: 'Next.js / React' },
  { id: 'supabase', name: 'Supabase' },
  { id: 'css', name: 'CSS 样式' }
];

export default function Articles() {
  const [articles, setArticles] = useState<any[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    async function fetchArticles() {
      try {
        const { data: dbArticles, error } = await supabase
          .from('articles')
          .select('*')
          .eq('published', true)
          .order('created_at', { ascending: false });

        if (!error && dbArticles && dbArticles.length > 0) {
          setArticles(dbArticles);
        } else {
          setArticles(MOCK_ARTICLES);
        }
      } catch (err) {
        console.error('Failed to fetch articles, fallback to mock', err);
        setArticles(MOCK_ARTICLES);
      } finally {
        setLoading(false);
      }
    }

    fetchArticles();
  }, []);

  // Filter and Search Logic
  useEffect(() => {
    let result = articles;

    // Apply Filter
    if (activeFilter !== 'all') {
      result = result.filter((article) => {
        const tags = article.tags?.map((t: string) => t.toLowerCase()) || [];
        if (activeFilter === 'next') {
          return tags.includes('next.js') || tags.includes('react') || tags.includes('performance');
        }
        if (activeFilter === 'supabase') {
          return tags.includes('supabase') || tags.includes('postgres') || tags.includes('security');
        }
        if (activeFilter === 'css') {
          return tags.includes('css') || tags.includes('vanilla css') || tags.includes('tailwind');
        }
        return false;
      });
    }

    // Apply Search
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (article) =>
          article.title.toLowerCase().includes(query) ||
          article.summary.toLowerCase().includes(query) ||
          article.tags?.some((tag: string) => tag.toLowerCase().includes(query))
      );
    }

    setFilteredArticles(result);
  }, [articles, searchQuery, activeFilter]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={`${styles.title} text-gradient`}>个人博客</h1>
        <p className={styles.subtitle}>
          分享全栈开发、系统架构、用户体验设计以及独立产品开发的心路历程与技术实践。
        </p>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        {/* Search */}
        <div className={`${styles.searchWrapper} form-group`} style={{ marginBottom: 0, position: 'relative' }}>
          <input
            type="text"
            placeholder="搜索文章标题、内容、标签..."
            className="form-input"
            style={{ paddingLeft: '2.5rem' }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }}
          />
        </div>

        {/* Filters */}
        <div className={styles.filterWrapper}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`${styles.filterBtn} ${activeFilter === cat.id ? styles.filterBtnActive : ''}`}
              onClick={() => setActiveFilter(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Articles List Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <Loader2 size={36} className="animate-spin" style={{ color: 'var(--accent-purple)' }} />
        </div>
      ) : filteredArticles.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-secondary)' }}>
          没有搜索到相关文章，换个关键词再试试吧。
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredArticles.map((article) => (
            <div key={article.id} className={`${styles.card} glass glass-hover`}>
              <div className={styles.meta}>
                <span>{formatDate(article.created_at)}</span>
                <span>•</span>
                <span>{article.read_time || 5} 分钟阅读</span>
              </div>
              
              <h2 className={styles.articleTitle}>{article.title}</h2>
              <p className={styles.summary}>{article.summary}</p>
              
              <div className={styles.tags}>
                {article.tags?.map((tag: string) => (
                  <span key={tag} className={styles.tag}>
                    {tag}
                  </span>
                ))}
              </div>
              
              <div style={{ marginTop: '1rem' }}>
                <Link href={`/articles/${article.id}`} className={styles.readMore}>
                  <span>阅读全文</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

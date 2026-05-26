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
    title: '企业级 B 端系统设计规范与组件化降本增效实践',
    summary: '详述如何通过统一的 UI 规范与组件库沉淀，减少重复开发工时，提升大客户投标应标速度与品牌一致性。',
    created_at: '2026-05-20T08:00:00.000Z',
    read_time: 6,
    tags: ['设计规范', 'B端标准化', '组件化']
  },
  {
    id: 'mock-a2',
    title: '5W2H 框架在物流 SaaS 解决方案从 0 到 1 规划中的应用',
    summary: '以顺店通重构和丰友惠平台开发为例，拆解如何通过 5W2H 展开需求调研、方案设计、成本测算与闭环交付。',
    created_at: '2026-05-15T08:00:00.000Z',
    read_time: 8,
    tags: ['解决方案', '5W2H方法论', '产品设计']
  },
  {
    id: 'mock-a3',
    title: '竞标大客户应标方案编制与差异化竞品提炼的核心秘诀',
    summary: '梳理政企与大客户应标的技术与设计方案，详述如何在方案中精准提炼出契合客户诉求的差异化竞争优势以提高中标率。',
    created_at: '2026-05-02T12:00:00.000Z',
    read_time: 5,
    tags: ['售前应标', '解决方案', '竞品分析']
  }
];

const CATEGORIES = [
  { id: 'all', name: '全部' },
  { id: 'sol', name: '解决方案' },
  { id: 'design', name: '设计规范' },
  { id: 'bidding', name: '售前与应标' }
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
        if (activeFilter === 'sol') {
          return tags.includes('解决方案') || tags.includes('5w2h方法论') || tags.includes('产品设计');
        }
        if (activeFilter === 'design') {
          return tags.includes('设计规范') || tags.includes('b端标准化') || tags.includes('组件化');
        }
        if (activeFilter === 'bidding') {
          return tags.includes('售前与应标') || tags.includes('售前应标') || tags.includes('竞品分析');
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
          分享在物流 SaaS、大客户解决方案、设计规范体系沉淀以及售前应标讲标等领域的工程实践与思考。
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

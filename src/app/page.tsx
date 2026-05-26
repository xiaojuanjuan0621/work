'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Code, Database, Sparkles, Terminal, Cpu, Layout, Layers } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import styles from './page.module.css';

// Mock Fallbacks
const MOCK_PROJECTS = [
  {
    id: 'mock-1',
    title: 'Nova AI Code Helper',
    description: '一款基于大语言模型与 Next.js 研发的创意 AI 辅助编程助手，支持代码自动补全、审查与重构。',
    tags: ['React', 'TypeScript', 'Next.js', 'LLMs'],
    project_url: '#',
    github_url: '#'
  },
  {
    id: 'mock-2',
    title: 'Ether Grid Analytics',
    description: '实时去中心化网络监控大屏，采用三维可视化图表与 WebGL 技术渲染海量账本动态数据。',
    tags: ['WebGL', 'Next.js', 'Supabase', 'ECharts'],
    project_url: '#',
    github_url: '#'
  },
  {
    id: 'mock-3',
    title: 'Aura Creative Portfolio',
    description: '面向新锐创意工作室的极简响应式摄影与作品集系统，支持全局流光滤镜与视差过渡动画。',
    tags: ['CSS Modules', 'Vanilla CSS', 'RSC', 'Figma'],
    project_url: '#',
    github_url: '#'
  }
];

const MOCK_ARTICLES = [
  {
    id: 'mock-a1',
    title: '使用 Next.js App Router 打造极致性能网站的最佳实践',
    summary: '深入探讨 React Server Components 的生命周期、数据获取缓存机制以及搭配 CSS Modules 时的样式首屏渲染优化技巧。',
    created_at: '2026-05-20T08:00:00.000Z',
    read_time: 6,
    tags: ['Next.js', 'Performance']
  },
  {
    id: 'mock-a2',
    title: '深入浅出 Supabase：独立开发者的全栈数据库武器',
    summary: '从 PostgreSQL 底层机制切入，详解如何利用 Supabase Auth 进行第三方登录，以及通过行级安全策略（RLS）构建稳固的 API 防线。',
    created_at: '2026-05-15T08:00:00.000Z',
    read_time: 8,
    tags: ['Supabase', 'Postgres']
  }
];

const TECH_STACK = [
  { name: 'React / Next.js', icon: <Code size={24} /> },
  { name: 'TypeScript', icon: <Terminal size={24} /> },
  { name: 'Node.js', icon: <Cpu size={24} /> },
  { name: 'Supabase / PostgreSQL', icon: <Database size={24} /> },
  { name: 'CSS Modules', icon: <Layout size={24} /> },
  { name: 'UI / UX Design', icon: <Layers size={24} /> }
];

export default function Home() {
  const [projects, setProjects] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch projects
        const { data: dbProjects, error: projError } = await supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(3);

        // Fetch articles
        const { data: dbArticles, error: artError } = await supabase
          .from('articles')
          .select('*')
          .eq('published', true)
          .order('created_at', { ascending: false })
          .limit(2);

        if (!projError && dbProjects && dbProjects.length > 0) {
          setProjects(dbProjects);
        } else {
          setProjects(MOCK_PROJECTS);
        }

        if (!artError && dbArticles && dbArticles.length > 0) {
          setArticles(dbArticles);
        } else {
          setArticles(MOCK_ARTICLES);
        }
      } catch (err) {
        console.error('Failed to fetch from Supabase, loading fallback mocks', err);
        setProjects(MOCK_PROJECTS);
        setArticles(MOCK_ARTICLES);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.badge}>
          <span className={styles.badgeDot}></span>
          <Sparkles size={14} style={{ color: 'var(--accent-purple)' }} />
          <span>开放接收新项目与全职机会</span>
        </div>
        
        <h1 className={`${styles.title} text-gradient`}>
          让我们用热烈的掌声欢迎21世纪最伟大的创造者王娟
        </h1>
        
        <p className={styles.subtitle}>
          你好，我是 Wangjuan。一名全栈软件开发工程师与创意设计师。我擅长利用 React、Next.js 与 PostgreSQL 打造高效、安全且视觉卓越的互联网应用程序。
        </p>
        
        <div className={styles.ctas}>
          <Link href="/projects" className="btn btn-primary">
            <span>浏览作品</span>
            <ArrowRight size={16} />
          </Link>
          <Link href="/contact" className="btn btn-secondary">
            <span>联系我</span>
          </Link>
        </div>
      </section>

      {/* Tech Stack Grid */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>核心技术栈</h2>
          <p className={styles.sectionSubtitle}>熟练运用的数字工具和现代编程语言</p>
        </div>

        <div className={styles.techGrid}>
          {TECH_STACK.map((tech) => (
            <div key={tech.name} className={`${styles.techCard} glass glass-hover`}>
              <div className={styles.techIcon}>
                {tech.icon}
              </div>
              <div className={styles.techName}>{tech.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Projects */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>精选项目</h2>
          <p className={styles.sectionSubtitle}>近期设计与开发的得意之作</p>
        </div>

        <div className={styles.projectsGrid}>
          {loading ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="glass" style={{ height: '380px', animation: 'pulse 1.5s infinite ease-in-out' }} />
            ))
          ) : (
            projects.map((project) => (
              <div key={project.id} className={`${styles.projectCard} glass glass-hover`}>
                <div className={styles.projectImageWrapper}>
                  {project.image_url ? (
                    project.image_url.toLowerCase().endsWith('.pdf') ? (
                      <div className={styles.projectImagePlaceholder} style={{ fontSize: '3rem' }}>📄 PDF</div>
                    ) : (
                      <img src={project.image_url} alt={project.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    )
                  ) : (
                    <div className={styles.projectImagePlaceholder}>💻</div>
                  )}
                </div>
                <div className={styles.projectContent}>
                  <div className={styles.projectTags}>
                    {project.tags?.map((tag: string) => (
                      <span key={tag} className={styles.projectTag}>{tag}</span>
                    ))}
                  </div>
                  <h3 className={styles.projectTitle}>{project.title}</h3>
                  <p className={styles.projectDesc}>{project.description}</p>
                  <div className={styles.projectFooter}>
                    <span>查看详情</span>
                    <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className={styles.viewAllContainer}>
          <Link href="/projects" className="btn btn-secondary" style={{ borderRadius: '30px' }}>
            <span>查看全部项目</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Recent Articles */}
      <section className={styles.section} style={{ marginBottom: '4rem' }}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>最新文章</h2>
          <p className={styles.sectionSubtitle}>技术心得、开发技巧与工程思考</p>
        </div>

        <div className={styles.articlesGrid}>
          {loading ? (
            Array(2).fill(0).map((_, i) => (
              <div key={i} className="glass" style={{ height: '220px', animation: 'pulse 1.5s infinite ease-in-out' }} />
            ))
          ) : (
            articles.map((article) => (
              <div key={article.id} className={`${styles.articleCard} glass glass-hover`}>
                <div className={styles.articleMeta}>
                  <span>{formatDate(article.created_at)}</span>
                  <span>•</span>
                  <span>{article.read_time || 5} 分钟阅读</span>
                </div>
                <h3 className={styles.articleTitle}>{article.title}</h3>
                <p className={styles.articleSummary}>{article.summary}</p>
                <Link href={`/articles/${article.id}`} className={styles.articleLink}>
                  <span>阅读全文</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            ))
          )}
        </div>

        <div className={styles.viewAllContainer}>
          <Link href="/articles" className="btn btn-secondary" style={{ borderRadius: '30px' }}>
            <span>访问个人博客</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}

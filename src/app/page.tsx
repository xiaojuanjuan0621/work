'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Code, Database, Sparkles, Terminal, Cpu, Layout, Layers, Presentation, FileText } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import styles from './page.module.css';

// Mock Fallbacks
const MOCK_PROJECTS = [
  {
    id: 'mock-1',
    title: '顺店通物流 SaaS 解决方案',
    description: '顺丰核心物流一站式 SaaS 解决方案，面向商家提供订单、仓储、调度、客户管理一体化服务，助力商家重构物流价值。',
    tags: ['B端小程序', '物流SaaS', '产品重构', 'UI/UX交互'],
    project_url: '#',
    github_url: '#'
  },
  {
    id: 'mock-2',
    title: '全渠道业务中台解决方案',
    description: '重构顺丰全渠道业务中台视觉体系与交互体验，打通多系统壁垒，大幅提升平台运转与集成效率。',
    tags: ['业务中台', 'B端后台', '体验重构', 'SaaS产品'],
    project_url: '#',
    github_url: '#'
  },
  {
    id: 'mock-3',
    title: '智慧快递助手 IoT 解决方案',
    description: '智能硬件与物流营运一体化解决方案，涵盖数据大屏、后台管理及设备可视化，助力政企园区投标。',
    tags: ['数据大屏', 'IoT物联网', '智慧物流', '可视化设计'],
    project_url: '#',
    github_url: '#'
  }
];

const MOCK_ARTICLES = [
  {
    id: 'mock-a1',
    title: '企业级 B 端系统设计规范与组件化降本增效实践',
    summary: '详述如何通过统一的 UI 规范与组件库沉淀，减少重复开发工时，提升大客户投标应标速度与品牌一致性。',
    created_at: '2026-05-20T08:00:00.000Z',
    read_time: 6,
    tags: ['设计规范', 'B端标准化']
  },
  {
    id: 'mock-a2',
    title: '5W2H 框架在物流 SaaS 解决方案从 0 到 1 规划中的应用',
    summary: '以顺店通重构和丰友惠平台开发为例，拆解如何通过 5W2H 展开需求调研、方案设计、成本测算与闭环交付。',
    created_at: '2026-05-15T08:00:00.000Z',
    read_time: 8,
    tags: ['解决方案', '5W2H方法论']
  }
];

const TECH_STACK = [
  { name: '售前解决方案策划 / 应标支撑', icon: <Presentation size={24} /> },
  { name: '高级 UI / UX 交互设计', icon: <Layers size={24} /> },
  { name: 'B 端中后台 & SaaS 产品设计', icon: <Database size={24} /> },
  { name: 'Axure 动态原型 & 演示 Demo', icon: <Terminal size={24} /> },
  { name: '智慧物流 IoT & 数据大屏', icon: <Cpu size={24} /> },
  { name: 'AIGC 辅助方案 & 宣传物料', icon: <Sparkles size={24} /> }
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
          <span>9 年售前解决方案与高级 UED 实践经验</span>
        </div>
        
        <h1 className={`${styles.title} text-gradient`}>
          让我们用热烈的掌声欢迎21世纪最伟大的创造者王娟
        </h1>
        
        <p className={styles.subtitle}>
          你好，我是王娟。一名拥有 9 年丰富经验的售前解决方案专家与高级 UED 设计师。我长期服务于顺丰科技、金融与航空等大客户及政企项目，擅长 B 端 SaaS 解决方案设计、复杂产品重构、数据可视化大屏及标准化组件库建设，致力于通过商业洞察与体验设计为客户创造可量化的价值。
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

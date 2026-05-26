'use client';

import React, { useState, useEffect } from 'react';
import { Search, X, ExternalLink, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import styles from './projects.module.css';

const GithubIcon = ({ size = 16 }: { size?: number }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

// Rich mock data as fallback
const MOCK_PROJECTS = [
  {
    id: 'mock-1',
    title: 'Nova AI Code Helper',
    description: '一款基于大语言模型与 Next.js 研发的创意 AI 辅助编程助手，支持代码自动补全、审查与重构。',
    long_description: 'Nova AI Code Helper 是专门为现代前端开发打造的智能化研发工具。项目集成多款流行大模型API，通过上下文精准预测，为开发者在编码过程中提供实时补全、逻辑解释和单元测试生成功能。\n\n技术架构采用 Next.js App Router 配合 React Server Components 进行首屏优化，核心逻辑封装于 Edge Routes 中，确保响应延迟低于 150ms。样式完全采用原生的 CSS Modules 构建，支持柔和的暗黑磨砂玻璃视觉特效。',
    tags: ['React', 'Next.js', 'TypeScript', 'AI', 'LLMs'],
    project_url: 'https://example.com',
    github_url: 'https://github.com'
  },
  {
    id: 'mock-2',
    title: 'Ether Grid Analytics',
    description: '实时去中心化网络监控大屏，采用三维可视化图表与 WebGL 技术渲染海量账本动态数据。',
    long_description: 'Ether Grid Analytics 是一个企业级分布式账本监控大屏。专为处理高频次网络事务设计，通过 WebSocket 接入真实网络流，动态刷新网络状态指标。\n\n核心图表层采用 WebGL 加速的 3D 星系网络结构展示节点对等连接。配合 CSS custom variables 与原生动画，使得数据加载与切换流畅自如。',
    tags: ['WebGL', 'Next.js', 'Supabase', 'ECharts', 'WebGL/3D'],
    project_url: 'https://example.com',
    github_url: 'https://github.com'
  },
  {
    id: 'mock-3',
    title: 'Aura Creative Portfolio',
    description: '面向新锐创意工作室的极简响应式摄影与作品集系统，支持全局流光滤镜与视差过渡动画。',
    long_description: 'Aura Creative Portfolio 是专为视觉艺术家、设计师量身定制的创意作品集平台。着眼于“极简美学”与“沉浸式体验”。\n\n该产品实现了完美的视差滚动效果（Parallax Scrolling）和全局的流光色彩微动画。通过 CSS modules 和原生 CSS Variables，实现了极轻量的样式资源包，整体 Lighthouse 跑分达到 100 满分。',
    tags: ['CSS Modules', 'Vanilla CSS', 'Figma', 'UX/UI', 'Design'],
    project_url: 'https://example.com',
    github_url: 'https://github.com'
  },
  {
    id: 'mock-4',
    title: 'Pulse Flow Management',
    description: '轻量化团队项目协作与敏捷看板系统，搭载 Supabase 实时数据库服务实现多端协同。',
    long_description: 'Pulse Flow 是一款极简的看板式协同工具，旨在简化团队任务管理流程。\n\n项目完全基于 Supabase 的 Realtime subscription（实时订阅机制）开发，当一位协作者拖拽卡片时，其他所有在线成员的屏幕将同步生成无缝过渡动画。数据库访问通过 Row Level Security 控制，提供企业级数据安全性。',
    tags: ['React', 'Supabase', 'Realtime', 'SaaS'],
    project_url: 'https://example.com',
    github_url: 'https://github.com'
  }
];

const CATEGORIES = [
  { id: 'all', name: '全部' },
  { id: 'next', name: 'React/Next.js' },
  { id: 'ai', name: 'AI/智能' },
  { id: '3d', name: '三维渲染/WebGL' },
  { id: 'design', name: '设计与创意' }
];

export default function Projects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  
  // Selected Project for Modal
  const [selectedProject, setSelectedProject] = useState<any | null>(null);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const { data: dbProjects, error } = await supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && dbProjects && dbProjects.length > 0) {
          setProjects(dbProjects);
        } else {
          setProjects(MOCK_PROJECTS);
        }
      } catch (err) {
        console.error('Failed to fetch projects, fallback to mock', err);
        setProjects(MOCK_PROJECTS);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  // Handle Search and Filter logic
  useEffect(() => {
    let result = projects;

    // Apply Filter
    if (activeFilter !== 'all') {
      result = result.filter((project) => {
        const tags = project.tags?.map((t: string) => t.toLowerCase()) || [];
        if (activeFilter === 'next') {
          return tags.includes('next.js') || tags.includes('react') || tags.includes('typescript');
        }
        if (activeFilter === 'ai') {
          return tags.includes('ai') || tags.includes('llms');
        }
        if (activeFilter === '3d') {
          return tags.includes('webgl') || tags.includes('webgl/3d') || tags.includes('echarts');
        }
        if (activeFilter === 'design') {
          return tags.includes('design') || tags.includes('css modules') || tags.includes('vanilla css') || tags.includes('figma') || tags.includes('ux/ui');
        }
        return false;
      });
    }

    // Apply Search
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (project) =>
          project.title.toLowerCase().includes(query) ||
          project.description.toLowerCase().includes(query) ||
          project.tags?.some((tag: string) => tag.toLowerCase().includes(query))
      );
    }

    setFilteredProjects(result);
  }, [projects, searchQuery, activeFilter]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={`${styles.title} text-gradient`}>作品展示</h1>
        <p className={styles.subtitle}>
          这里记录了我自主研发以及深度参与设计的产品与工程项目，涵盖 AI 辅助开发、三维图形渲染以及实时多端同步应用。
        </p>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        {/* Search */}
        <div className={`${styles.searchWrapper} form-group`} style={{ marginBottom: 0, position: 'relative' }}>
          <input
            type="text"
            placeholder="搜索项目、技术标签..."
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

      {/* Projects Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <Loader2 size={36} className="animate-spin" style={{ color: 'var(--accent-purple)' }} />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-secondary)' }}>
          没有找到匹配的作品，换个筛选条件试试吧。
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className={`${styles.card} glass glass-hover`}
              onClick={() => setSelectedProject(project)}
            >
              <div className={styles.imageWrapper}>
                {project.image_url ? (
                  project.image_url.toLowerCase().endsWith('.pdf') ? (
                    <div className={styles.imagePlaceholder} style={{ fontSize: '3rem' }}>📄 PDF</div>
                  ) : (
                    <img
                      src={project.image_url}
                      alt={project.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  )
                ) : (
                  <div className={styles.imagePlaceholder}>💻</div>
                )}
              </div>
              <div className={styles.content}>
                <div className={styles.tags}>
                  {project.tags?.map((tag: string) => (
                    <span key={tag} className={styles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>
                <h2 className={styles.projectTitle}>{project.title}</h2>
                <p className={styles.projectDesc}>{project.description}</p>
                <div className={styles.cardFooter}>
                  <span>查看详情与代码</span>
                  <ExternalLink size={16} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedProject && (
        <div className={styles.modalOverlay} onClick={() => setSelectedProject(null)}>
          <div className={`${styles.modalContent} glass`} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeBtn} onClick={() => setSelectedProject(null)}>
              <X size={18} />
            </button>

            <div className={styles.modalImage}>
              {selectedProject.image_url ? (
                selectedProject.image_url.toLowerCase().endsWith('.pdf') ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '4.5rem' }}>📄</span>
                    <a
                      href={selectedProject.image_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
                    >
                      点击打开 PDF 项目文件
                    </a>
                  </div>
                ) : (
                  <img
                    src={selectedProject.image_url}
                    alt={selectedProject.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                )
              ) : (
                <span>💻</span>
              )}
            </div>

            <div className={styles.modalBody}>
              <h2 className={styles.modalTitle}>{selectedProject.title}</h2>
              
              <div className={`${styles.tags} ${styles.modalTags}`}>
                {selectedProject.tags?.map((tag: string) => (
                  <span key={tag} className={styles.tag}>
                    {tag}
                  </span>
                ))}
              </div>

              <p className={styles.modalDesc}>
                {selectedProject.long_description || selectedProject.description}
              </p>

              <div className={styles.modalActions}>
                {selectedProject.project_url && selectedProject.project_url !== '#' && (
                  <a
                    href={selectedProject.project_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    <ExternalLink size={16} />
                    <span>访问项目演示</span>
                  </a>
                )}
                {selectedProject.github_url && selectedProject.github_url !== '#' && (
                  <a
                    href={selectedProject.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    <GithubIcon size={16} />
                    <span>查看源码仓库</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

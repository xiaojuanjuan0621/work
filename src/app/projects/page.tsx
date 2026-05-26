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
    title: '顺店通物流 SaaS 解决方案',
    description: '顺丰核心物流一站式 SaaS 解决方案，实现多角色、多场景、全链路闭环设计与产品重构。',
    long_description: '针对顺店通小程序与业务后台进行的深度重构与升级。项目面向大中小型商家提供订单管理、仓储出入库、配送调度与核心数据看板。原系统由于逻辑臃肿、步骤烦琐导致用户流失严重。本次设计主导了从竞品剖析、用户痛点梳理到信息层级精简的全路径体验重构。\n\n成果：最终用户满意度提升至 4.8/5 分，极大挽回了流失与流向客户；并借此成功沉淀出物流 SaaS 产品的标准化应标框架与设计规范体系。',
    tags: ['移动端', '小程序', '物流SaaS', '产品重构', 'UI/UX设计'],
    project_url: '#',
    github_url: '#'
  },
  {
    id: 'mock-2',
    title: '全渠道业务中台系统',
    description: '重构顺丰全渠道业务中台视觉体系与交互逻辑，统一多端系统集成，显著提升运营效率。',
    long_description: '作为顺丰大型商家管理物流运营的中枢，本项目聚焦于整合复杂的系统流程并统一多业务线的交互规范。通过重新定义表单交互态、统一全局信息流、整合复杂报表，使得开发团队在面对不同子模块开发时保持极佳的品牌一致性与体验一致性。\n\n成果：实现平台高度集成，帮助商家的整体物流运筹与操作流转效率提升了 10% 到 30%，大大降低了大型商家后台的整体上手与运维成本。',
    tags: ['B端后台', '物流中台', '交互重构', 'SaaS产品', '效率提升'],
    project_url: '#',
    github_url: '#'
  },
  {
    id: 'mock-3',
    title: '企业级 B 端 UI 规范解决方案',
    description: '主导制定顺丰企业级后台设计 standard 规范，提供可复用组件库，显著实现降本增效与应标加速。',
    long_description: '为应对多系统重复开发、设计风格冲突以及应标演示交付慢等核心痛点，主导制定并实施了华东区统一的后台规范设计体系。设计并沉淀了包含 100+ 交互组件及图表样式的组件库与资产包。\n\n成果：该方案使 UI 设计与前端开发的平均协作工时累计节约了 251 小时，极大加快了政企大客户投标文件的方案可视化呈现速度，并显著降低了维护和开发成本。',
    tags: ['设计系统', '组件库', '标准化', '组件化', '降本增效', 'UI规范'],
    project_url: '#',
    github_url: '#'
  },
  {
    id: 'mock-4',
    title: '智慧快递助手 IoT 解决方案',
    description: '结合 IoT 智能硬件与物流营运一体化的大屏数据可视化与管理终端，支撑全国 43 个业务区。',
    long_description: '这是一套由智能营运硬件、设备状态大屏监控与运营后台管理组成的软硬件一体化解决方案。为了解决传统营运中人力成本高、状态数据不透明的硬伤，项目重构了智能收发设备和智能楼宇机器人派送交互模块，并设计了全国性及业务区两级数据监控大屏。\n\n成果：目前项目已成功推广覆盖超 400 个客户，首批设备上线 400 台以上。在 2020 年上半年，通过该解决方案成功处理的快件业务量突破 1 亿单。',
    tags: ['数据大屏', 'IoT物联网', '智慧物流', '硬件管理', '可视化'],
    project_url: '#',
    github_url: '#'
  }
];

const CATEGORIES = [
  { id: 'all', name: '全部' },
  { id: 'mobile', name: '移动端/小程序' },
  { id: 'middle', name: '中台与后台系统' },
  { id: 'visual', name: '数据可视化大屏' },
  { id: 'standards', name: '设计规范组件化' }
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
        if (activeFilter === 'mobile') {
          return tags.includes('移动端') || tags.includes('小程序') || tags.includes('b端小程序');
        }
        if (activeFilter === 'middle') {
          return tags.includes('中台系统') || tags.includes('b端后台') || tags.includes('物流中台') || tags.includes('中台与后台') || tags.includes('saas产品') || tags.includes('中台与后台系统') || tags.includes('中台') || tags.includes('b端中后台');
        }
        if (activeFilter === 'visual') {
          return tags.includes('数据大屏') || tags.includes('iot物联网') || tags.includes('智慧物流') || tags.includes('可视化') || tags.includes('数据大屏');
        }
        if (activeFilter === 'standards') {
          return tags.includes('设计系统') || tags.includes('组件库') || tags.includes('标准化') || tags.includes('组件化') || tags.includes('ui规范');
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
          这里记录了我作为解决方案负责人与 UED 设计师主导和深度参与的顺丰物流产品、中后台系统及智能硬件大屏等核心解决方案。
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

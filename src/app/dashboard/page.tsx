'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  FolderGit2,
  FileText,
  Mail,
  Plus,
  Edit,
  Trash2,
  Loader2,
  Eye,
  EyeOff,
  ExternalLink,
  AlertTriangle,
  LogOut,
  X,
  Upload
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import styles from './dashboard.module.css';

type ActiveTab = 'projects' | 'articles' | 'messages';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('projects');
  const [user, setUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Data States
  const [projects, setProjects] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // DB Table Existence warning
  const [dbError, setDbError] = useState<string | null>(null);

  // Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'project' | 'article'>('project');
  const [editId, setEditId] = useState<string | null>(null); // null means adding

  // Project Form
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    long_description: '',
    image_url: '',
    tags: '',
    project_url: '',
    github_url: ''
  });

  // Article Form
  const [articleForm, setArticleForm] = useState({
    title: '',
    summary: '',
    content: '',
    tags: '',
    read_time: 5,
    published: true
  });

  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const router = useRouter();

  // 1. Auth Guard Check
  useEffect(() => {
    async function checkAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          router.push('/login');
        } else {
          setUser(session.user);
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        router.push('/login');
      } finally {
        setLoadingUser(false);
      }
    }
    checkAuth();
  }, [router]);

  // 2. Fetch Data based on active tab
  useEffect(() => {
    if (!user) return;
    fetchTabContents(activeTab);
  }, [user, activeTab]);

  const fetchTabContents = async (tab: ActiveTab) => {
    setLoadingData(true);
    setDbError(null);
    try {
      if (tab === 'projects') {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        setProjects(data || []);
      } else if (tab === 'articles') {
        const { data, error } = await supabase
          .from('articles')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        setArticles(data || []);
      } else if (tab === 'messages') {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        setMessages(data || []);
      }
    } catch (err: any) {
      console.error(`Error loading ${tab}:`, err);
      // Check if table does not exist
      if (err.code === 'PGRST116' || err.message?.includes('does not exist')) {
        setDbError(`数据库未检测到「${tab === 'projects' ? 'projects' : tab === 'articles' ? 'articles' : 'messages'}」表。请确保您已在 Supabase 控制台的 SQL Editor 中执行了建表脚本。`);
      } else {
        setDbError(err.message || '数据加载失败。');
      }
    } finally {
      setLoadingData(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  // 3. Delete logic
  const handleDelete = async (id: string, table: 'projects' | 'articles' | 'messages') => {
    if (!confirm('您确定要删除此项吗？该操作无法撤销。')) return;

    try {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      
      // Update UI state
      if (table === 'projects') setProjects(projects.filter((p) => p.id !== id));
      if (table === 'articles') setArticles(articles.filter((a) => a.id !== id));
      if (table === 'messages') setMessages(messages.filter((m) => m.id !== id));
    } catch (err: any) {
      alert(`删除失败: ${err.message}`);
    }
  };

  // 4. Toggle Read status on Messages
  const toggleMessageRead = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('messages')
        .update({ read: !currentStatus })
        .eq('id', id);
      if (error) throw error;
      
      setMessages(messages.map((m) => (m.id === id ? { ...m, read: !currentStatus } : m)));
    } catch (err: any) {
      alert(`更新状态失败: ${err.message}`);
    }
  };

  // 5. Open Form Modal
  const openFormModal = (type: 'project' | 'article', item: any = null) => {
    setModalType(type);
    setIsModalOpen(true);
    
    if (item) {
      setEditId(item.id);
      if (type === 'project') {
        setProjectForm({
          title: item.title || '',
          description: item.description || '',
          long_description: item.long_description || '',
          image_url: item.image_url || '',
          tags: item.tags ? item.tags.join(', ') : '',
          project_url: item.project_url || '',
          github_url: item.github_url || ''
        });
      } else {
        setArticleForm({
          title: item.title || '',
          summary: item.summary || '',
          content: item.content || '',
          tags: item.tags ? item.tags.join(', ') : '',
          read_time: item.read_time || 5,
          published: item.published !== undefined ? item.published : true
        });
      }
    } else {
      setEditId(null); // Add mode
      if (type === 'project') {
        setProjectForm({ title: '', description: '', long_description: '', image_url: '', tags: '', project_url: '', github_url: '' });
      } else {
        setArticleForm({ title: '', summary: '', content: '', tags: '', read_time: 5, published: true });
      }
    }
  };

  // 5.5 File Upload Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // Create a unique filepath
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      // Upload file to Supabase storage bucket 'portfolio-assets'
      const { data, error } = await supabase.storage
        .from('portfolio-assets')
        .upload(filePath, file);

      if (error) throw error;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('portfolio-assets')
        .getPublicUrl(filePath);

      const publicUrl = urlData.publicUrl;

      // Save to projectForm image_url field
      setProjectForm((prev) => ({ ...prev, image_url: publicUrl }));
    } catch (err: any) {
      alert(`上传失败: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  // 6. Submit Form Modal
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (modalType === 'project') {
        const payload = {
          title: projectForm.title.trim(),
          description: projectForm.description.trim(),
          long_description: projectForm.long_description.trim() || null,
          image_url: projectForm.image_url.trim() || null,
          tags: projectForm.tags ? projectForm.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
          project_url: projectForm.project_url.trim() || '#',
          github_url: projectForm.github_url.trim() || '#',
          user_id: user.id
        };

        if (editId) {
          // Edit
          const { error } = await supabase.from('projects').update(payload).eq('id', editId);
          if (error) throw error;
        } else {
          // Add
          const { error } = await supabase.from('projects').insert([payload]);
          if (error) throw error;
        }
      } else {
        const payload = {
          title: articleForm.title.trim(),
          summary: articleForm.summary.trim(),
          content: articleForm.content.trim(),
          tags: articleForm.tags ? articleForm.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
          read_time: Number(articleForm.read_time) || 5,
          published: articleForm.published,
          user_id: user.id
        };

        if (editId) {
          const { error } = await supabase.from('articles').update(payload).eq('id', editId);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('articles').insert([payload]);
          if (error) throw error;
        }
      }

      setIsModalOpen(false);
      fetchTabContents(activeTab);
    } catch (err: any) {
      alert(`保存失败: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingUser) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Loader2 size={36} className="animate-spin" style={{ color: 'var(--accent-purple)' }} />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h1 className="text-gradient">管理控制台</h1>
          <p>您好，管理员 {user?.email}。在这里管理您的作品、文章及留言。</p>
        </div>

        {/* Tab selector */}
        <div className={styles.tabs}>
          <button
            className={`${styles.tabBtn} ${activeTab === 'projects' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('projects')}
          >
            <FolderGit2 size={16} />
            <span>作品管理</span>
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'articles' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('articles')}
          >
            <FileText size={16} />
            <span>文章管理</span>
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'messages' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('messages')}
          >
            <Mail size={16} />
            <span>留言管理</span>
          </button>
        </div>
      </div>

      {/* Database Warning Banner */}
      {dbError && (
        <div
          className="glass"
          style={{
            display: 'flex',
            alignItems: 'start',
            gap: '1rem',
            padding: '1.5rem',
            borderColor: 'var(--accent-pink)',
            background: 'rgba(236, 72, 153, 0.05)',
            marginBottom: '2rem'
          }}
        >
          <AlertTriangle size={24} style={{ color: 'var(--accent-pink)', flexShrink: 0 }} />
          <div>
            <h3 style={{ color: '#ffffff', fontWeight: 700, marginBottom: '0.25rem' }}>数据库同步提示</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{dbError}</p>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {loadingData ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <Loader2 size={36} className="animate-spin" style={{ color: 'var(--accent-purple)' }} />
        </div>
      ) : (
        <>
          {/* Projects Tab */}
          {activeTab === 'projects' && (
            <div>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>项目作品列表</h2>
                <button
                  className="btn btn-primary"
                  onClick={() => openFormModal('project')}
                  disabled={!!dbError}
                >
                  <Plus size={16} />
                  <span>添加新作品</span>
                </button>
              </div>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>名称</th>
                      <th>简述</th>
                      <th>技术标签</th>
                      <th>链接</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                          暂无作品数据
                        </td>
                      </tr>
                    ) : (
                      projects.map((project) => (
                        <tr key={project.id}>
                          <td style={{ fontWeight: 600 }}>{project.title}</td>
                          <td style={{ maxWidth: '280px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                            {project.description}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                              {project.tags?.map((t: string) => (
                                <span key={t} className="glass" style={{ fontSize: '0.75rem', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>{t}</span>
                              ))}
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              {project.project_url && (
                                <a href={project.project_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-cyan)' }}>
                                  <ExternalLink size={14} />
                                </a>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className={styles.actionsCell}>
                              <button className={`${styles.actionBtn} ${styles.editBtn}`} onClick={() => openFormModal('project', project)}>
                                <Edit size={16} />
                              </button>
                              <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => handleDelete(project.id, 'projects')}>
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Articles Tab */}
          {activeTab === 'articles' && (
            <div>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>文章列表</h2>
                <button
                  className="btn btn-primary"
                  onClick={() => openFormModal('article')}
                  disabled={!!dbError}
                >
                  <Plus size={16} />
                  <span>撰写文章</span>
                </button>
              </div>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>标题</th>
                      <th>简述</th>
                      <th>阅读时长</th>
                      <th>状态</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {articles.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                          暂无文章数据
                        </td>
                      </tr>
                    ) : (
                      articles.map((article) => (
                        <tr key={article.id}>
                          <td style={{ fontWeight: 600 }}>{article.title}</td>
                          <td style={{ maxWidth: '280px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                            {article.summary}
                          </td>
                          <td>{article.read_time} 分钟</td>
                          <td>
                            {article.published ? (
                              <span className={`${styles.statusBadge} ${styles.badgeRead}`}>已发布</span>
                            ) : (
                              <span className={`${styles.statusBadge} ${styles.badgeUnread}`}>草稿</span>
                            )}
                          </td>
                          <td>
                            <div className={styles.actionsCell}>
                              <button className={`${styles.actionBtn} ${styles.editBtn}`} onClick={() => openFormModal('article', article)}>
                                <Edit size={16} />
                              </button>
                              <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => handleDelete(article.id, 'articles')}>
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Messages Tab */}
          {activeTab === 'messages' && (
            <div>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>访客留言板</h2>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  共 {messages.length} 条留言
                </span>
              </div>

              <div className={styles.messagesGrid}>
                {messages.length === 0 ? (
                  <div className="glass" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    暂无留言信息
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className={`${styles.messageCard} glass`}>
                      <div className={styles.messageHeader}>
                        <div>
                          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                            {msg.subject || '无主题'}
                          </h3>
                          <div className={styles.messageMeta}>
                            <span>发件人：{msg.name} ({msg.email})</span>
                            <span style={{ margin: '0 0.5rem' }}>|</span>
                            <span>{new Date(msg.created_at).toLocaleString('zh-CN')}</span>
                          </div>
                        </div>

                        <div className={styles.actionsCell}>
                          <button
                            className={styles.actionBtn}
                            onClick={() => toggleMessageRead(msg.id, msg.read)}
                            style={{ color: msg.read ? 'var(--text-muted)' : 'var(--accent-gold)' }}
                            title={msg.read ? '标记为未读' : '标记为已读'}
                          >
                            {msg.read ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                          <button
                            className={`${styles.actionBtn} ${styles.deleteBtn}`}
                            onClick={() => handleDelete(msg.id, 'messages')}
                            title="删除留言"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className={styles.messageBody}>{msg.message}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Form Dialog Modal */}
      {isModalOpen && (
        <div className={styles.overlay}>
          <div className={`${styles.formModal} glass`}>
            <div className={styles.modalHeader}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                {editId ? '编辑' : '添加'}
                {modalType === 'project' ? '项目作品' : '博客文章'}
              </h2>
              <button className={styles.actionBtn} onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit}>
              <div className={styles.modalContent}>
                {/* 1. Project Form Body */}
                {modalType === 'project' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">作品名称 *</label>
                      <input
                        type="text"
                        className="form-input"
                        required
                        value={projectForm.title}
                        onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">简要概述 *</label>
                      <input
                        type="text"
                        className="form-input"
                        required
                        placeholder="显示在列表页的卡片上"
                        value={projectForm.description}
                        onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">技术标签 (以英文逗号分割)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="React, Next.js, WebGL"
                        value={projectForm.tags}
                        onChange={(e) => setProjectForm({ ...projectForm, tags: e.target.value })}
                      />
                    </div>

                    <div className={styles.formRow}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">演示 URL</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="https://..."
                          value={projectForm.project_url}
                          onChange={(e) => setProjectForm({ ...projectForm, project_url: e.target.value })}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">开源库 URL (GitHub)</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="https://github.com/..."
                          value={projectForm.github_url}
                          onChange={(e) => setProjectForm({ ...projectForm, github_url: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">上传作品展示文件/图片 (图片或 PDF，可选)</label>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          className="form-input"
                          onChange={handleFileUpload}
                          disabled={uploading}
                          style={{ display: 'none' }}
                          id="file-upload-input"
                        />
                        <label
                          htmlFor="file-upload-input"
                          className="btn btn-secondary"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            borderStyle: 'dashed',
                            cursor: 'pointer',
                            padding: '1.25rem',
                            background: 'rgba(255, 255, 255, 0.02)'
                          }}
                        >
                          {uploading ? (
                            <>
                              <Loader2 size={18} className="animate-spin" />
                              <span>正在上传至云端...</span>
                            </>
                          ) : (
                            <>
                              <Upload size={18} />
                              <span>选择本地图片或 PDF 文件</span>
                            </>
                          )}
                        </label>

                        {/* File preview block */}
                        {projectForm.image_url && (
                          <div
                            className="glass"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              padding: '0.75rem 1rem',
                              background: 'rgba(255, 255, 255, 0.05)',
                              borderRadius: '8px'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              {projectForm.image_url.toLowerCase().endsWith('.pdf') ? (
                                <div style={{ background: 'rgba(236, 72, 153, 0.1)', color: 'var(--accent-pink)', padding: '0.5rem', borderRadius: '6px', display: 'flex', alignItems: 'center' }}>
                                  <FileText size={20} />
                                </div>
                              ) : (
                                <img
                                  src={projectForm.image_url}
                                  alt="Upload preview"
                                  style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                                />
                              )}
                              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
                                {projectForm.image_url.toLowerCase().endsWith('.pdf') ? '已上传 PDF 项目文件' : '已上传展示图片'}
                              </span>
                            </div>
                            <button
                              type="button"
                              className={styles.deleteBtn}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: 'auto' }}
                              onClick={() => setProjectForm({ ...projectForm, image_url: '' })}
                              title="删除此文件"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">详细介绍 (支持换行)</label>
                      <textarea
                        className="form-input"
                        rows={4}
                        style={{ resize: 'vertical' }}
                        value={projectForm.long_description}
                        onChange={(e) => setProjectForm({ ...projectForm, long_description: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                {/* 2. Article Form Body */}
                {modalType === 'article' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">文章标题 *</label>
                      <input
                        type="text"
                        className="form-input"
                        required
                        value={articleForm.title}
                        onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">精炼概述 *</label>
                      <input
                        type="text"
                        className="form-input"
                        required
                        placeholder="显示在博客列表卡片"
                        value={articleForm.summary}
                        onChange={(e) => setArticleForm({ ...articleForm, summary: e.target.value })}
                      />
                    </div>

                    <div className={styles.formRow}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">分类标签 (英文逗号分割)</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Next.js, Security"
                          value={articleForm.tags}
                          onChange={(e) => setArticleForm({ ...articleForm, tags: e.target.value })}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">预估阅读时间 (分钟)</label>
                        <input
                          type="number"
                          className="form-input"
                          min={1}
                          value={articleForm.read_time}
                          onChange={(e) => setArticleForm({ ...articleForm, read_time: Number(e.target.value) })}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">正文内容 (支持 Markdown 格式) *</label>
                      <textarea
                        className="form-input"
                        required
                        rows={10}
                        style={{ resize: 'vertical', fontFamily: 'monospace' }}
                        placeholder="使用 ## 表示二级标题，> 表示引用，\`\`\` 包裹代码块..."
                        value={articleForm.content}
                        onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        id="published"
                        checked={articleForm.published}
                        onChange={(e) => setArticleForm({ ...articleForm, published: e.target.checked })}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <label htmlFor="published" style={{ fontSize: '0.9rem', cursor: 'pointer', userSelect: 'none' }}>
                        立即发布（若不勾选，则存为草稿）
                      </label>
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                  disabled={submitting}
                >
                  取消
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>正在保存...</span>
                    </>
                  ) : (
                    <span>保存提交</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import styles from '../articles.module.css';

// Rich Mock Blog Contents for Fallback
const MOCK_ARTICLE_CONTENTS: Record<string, any> = {
  'mock-a1': {
    title: '使用 Next.js App Router 打造极致性能网站的最佳实践',
    created_at: '2026-05-20T08:00:00.000Z',
    read_time: 6,
    tags: ['Next.js', 'React', 'Performance'],
    content: `## 为什么选择 App Router？
Next.js App Router 自推出以来，已经成为构建现代化 React 应用程序的事实标准。它引入了 **React Server Components (RSC)**，通过在服务器端执行渲染，彻底消除了首屏的 JS 载入负荷，极大地提升了页面的 Web Vitals 评分。

## 核心优化策略
### 1. 深入理解 RSC 与 Client Components 的界限
默认情况下，App Router 下的所有组件均为 Server Components。它们只在服务器端执行，不会将 JS 依赖打包进客户端。对于交互性逻辑（如状态管理、事件监听），我们应严格限制在子组件层级，并标记 \`'use client'\`。

> 提示：保持树的顶部是 Server Component，而交互节点是 Client Component，这能获得最佳的代码拆分与最小的 JS 体积。

### 2. 精妙运用 CSS Modules
为了配合 App Router 的高性能，使用原生的 CSS Modules 可以带来零运行时开销。Next.js 会自动将每个页面所引用的 CSS Module 提取合并为单个 CSS 文件，并在首屏加载时通过 \`<link rel="stylesheet">\` 进行并行阻塞加载，避免了样式抖动（FOUC）。

### 3. 数据缓存与增量静态再生 (ISR)
Next.js 扩展了原生的 \`fetch\` API，提供了强大的数据缓存管理：
\`\`\`javascript
// 每次请求都重新验证，类似于 SSR
fetch('https://api.example.com', { cache: 'no-store' });

// 缓存 1 小时，即增量静态再生 (ISR)
fetch('https://api.example.com', { next: { revalidate: 3600 } });
\`\`\`

通过合理配置数据源的 Revalidate 选项，您可以让静态页面兼具高实时性，同时减轻后端数据库服务器的压力。`
  },
  'mock-a2': {
    title: '深入浅出 Supabase：独立开发者的全栈数据库武器',
    created_at: '2026-05-15T08:00:00.000Z',
    read_time: 8,
    tags: ['Supabase', 'Postgres', 'Security'],
    content: `## 什么是 Supabase？
Supabase 是目前最火的开源 Firebase 替代品。它为开发者提供了一个开箱即用的 PostgreSQL 实例、全套 Auth 鉴权服务、实时文件存储（Storage）以及基于 WebSocket 的 Realtime 实时同步套件。

## 为什么说 PostgreSQL 是独立开发者的福音？
Postgres 拥有极佳的关系型数据完整性和丰富的功能生态，例如 JSONB 格式支持、强大的 Full-text 搜索以及地理信息支持（PostGIS）。Supabase 没有创造新数据库，它只是为你提供了一个完美的 Postgres 托管平台，并为你封装了一层极度好用的 JS SDK。

## 构建安全的 RLS（行级安全）策略
Row Level Security (RLS) 是 Supabase 安全机制的灵魂。当客户端（如我们的 Next.js 网站）直接调用 Supabase 客户端接口时，由于使用的是匿名公钥 (anon key)，所有的安全性完全基于你编写的 Postgres 策略：

\`\`\`sql
-- 仅允许已登录的管理员对作品集表进行所有写操作，普通游客只能查询 (SELECT)
CREATE POLICY "允许公开读取作品" ON public.projects FOR SELECT USING (true);
CREATE POLICY "管理员写权限" ON public.projects FOR ALL USING (auth.role() = 'authenticated');
\`\`\`

通过配置 RLS 策略，您完全无需编写任何中转的 Express/Nest.js 后端代码，直接在前端即可安全地与数据库进行交互。这极大地加快了项目的交付速度！`
  },
  'mock-a3': {
    title: 'CSS Modules 还是 Tailwind CSS？我的样式方案选型思考',
    created_at: '2026-05-02T12:00:00.000Z',
    read_time: 5,
    tags: ['CSS', 'Vanilla CSS', 'Tailwind'],
    content: `## 样式方案的世纪之争
近几年来，样式开发方案层出不穷。Tailwind CSS 凭借其极致的开发效率与原子化类命名，在前端开发群体中掀起狂潮。然而，原生的 CSS Modules 在许多复杂项目中依旧散发着独特的魅力。

## Tailwind CSS 的长处与短板
### 优点
1. **开发极速**：不需要为起类名而烦恼，直接在 HTML/JSX 中编写样式。
2. **体积控制**：Purge 机制保证了生产包的极致精简，最终打包出的 CSS 几乎不会随代码规模线性增长。

### 缺点
1. **代码结构混乱**：过长的类名会让 JSX 变得极度冗长，降低了可读性。
2. **缺乏设计灵活性**：如果需要写极其复杂的定制化 3D 转换、自定义滤镜混合或局部微动画，最终还是要回退到原生 CSS 中书写。

## CSS Modules 的黄金法则
CSS Modules 允许我们编写纯正、原生的 CSS 代码，同时通过局部命名空间技术（编译时自动为类名加上哈希后缀）彻底解决了全局样式污染的问题。

### 为什么在本项目中使用 CSS Modules？
本作品集网站主打“高大上”的定制视觉，涉及大量的：
- 毛玻璃（Glassmorphism）高斯模糊渐变。
- 精细控制的 CSS 变量流动背景。
- 多处 hover 微交互弹性动画。

使用原生的 CSS，我们可以非常优雅地管理自定义 CSS Variables (e.g. \`--accent-purple\`)，编写干净的 \`@keyframes\` 动画，并保持组件 JSX 结构的清晰与可读，从而获得最佳的控制力与代码维护体验。`
  }
};

export default function ArticleDetail() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [article, setArticle] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchArticle() {
      if (!id) return;
      
      try {
        const { data, error } = await supabase
          .from('articles')
          .select('*')
          .eq('id', id)
          .single();

        if (!error && data) {
          setArticle(data);
        } else if (MOCK_ARTICLE_CONTENTS[id]) {
          setArticle(MOCK_ARTICLE_CONTENTS[id]);
        } else {
          setArticle(null);
        }
      } catch (err) {
        console.error('Error fetching article detail, loading fallback', err);
        if (MOCK_ARTICLE_CONTENTS[id]) {
          setArticle(MOCK_ARTICLE_CONTENTS[id]);
        } else {
          setArticle(null);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchArticle();
  }, [id]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Simple Markdown to HTML Renderer
  const renderMarkdown = (text: string) => {
    if (!text) return null;
    
    const lines = text.split('\n');
    let insideCodeBlock = false;
    let codeContent: string[] = [];
    const elements: React.ReactNode[] = [];

    lines.forEach((line, idx) => {
      // Handle Code Blocks
      if (line.trim().startsWith('```')) {
        if (insideCodeBlock) {
          // Close Code Block
          elements.push(
            <pre key={`code-${idx}`}>
              <code>{codeContent.join('\n')}</code>
            </pre>
          );
          codeContent = [];
          insideCodeBlock = false;
        } else {
          // Open Code Block
          insideCodeBlock = true;
        }
        return;
      }

      if (insideCodeBlock) {
        codeContent.push(line);
        return;
      }

      // Handle Headings
      if (line.startsWith('## ')) {
        elements.push(<h2 key={idx}>{line.substring(3)}</h2>);
      } else if (line.startsWith('### ')) {
        elements.push(<h3 key={idx}>{line.substring(4)}</h3>);
      } 
      // Handle Blockquotes
      else if (line.startsWith('> ')) {
        elements.push(<blockquote key={idx}>{line.substring(2)}</blockquote>);
      } 
      // Handle Blank Lines
      else if (line.trim() === '') {
        // Skip
      } 
      // Handle Paragraphs
      else {
        // Simple inline bold replacement (**text** to <strong>text</strong>)
        // and inline code replacement (`code` to <code>code</code>)
        let formattedLine: React.ReactNode = line;
        
        // Very basic inline parsing helper
        const parts = line.split(/(\*\*.*?\*\*|`.*?`)/);
        if (parts.length > 1) {
          formattedLine = parts.map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={pIdx}>{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('`') && part.endsWith('`')) {
              return <code key={pIdx}>{part.slice(1, -1)}</code>;
            }
            return part;
          });
        }
        
        elements.push(<p key={idx}>{formattedLine}</p>);
      }
    });

    return elements;
  };

  if (loading) {
    return (
      <div className={styles.readerContainer} style={{ display: 'flex', justifyContent: 'center', padding: '6rem 0' }}>
        <Loader2 size={36} className="animate-spin" style={{ color: 'var(--accent-purple)' }} />
      </div>
    );
  }

  if (!article) {
    return (
      <div className={styles.readerContainer} style={{ textAlign: 'center', padding: '6rem 0' }}>
        <h2 style={{ marginBottom: '1.5rem' }}>文章未找到</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          抱歉，您请求的博客文章不存在或已被管理员删除。
        </p>
        <Link href="/articles" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>返回文章列表</span>
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.readerContainer}>
      <Link href="/articles" className={styles.backBtn}>
        <ArrowLeft size={16} />
        <span>返回文章列表</span>
      </Link>

      <article className="glass" style={{ padding: '3rem' }}>
        <header className={styles.articleHeader}>
          <div className={styles.articleHeaderMeta}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Calendar size={14} />
              {formatDate(article.created_at)}
            </span>
            <span>•</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Clock size={14} />
              {article.read_time || 5} 分钟阅读
            </span>
          </div>

          <h1 className={`${styles.articleMainTitle} text-gradient`}>{article.title}</h1>
          
          <div className={styles.tags}>
            {article.tags?.map((tag: string) => (
              <span key={tag} className={styles.tag}>
                {tag}
              </span>
            ))}
          </div>
        </header>

        <div className={styles.articleBody}>
          {renderMarkdown(article.content)}
        </div>
      </article>
    </div>
  );
}

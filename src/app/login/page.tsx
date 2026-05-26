'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LogIn, UserPlus, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import styles from './login.module.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Status message
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.push('/dashboard');
      }
    });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      setStatus('error');
      setMessage('请填写所有必填字段。');
      return;
    }

    if (password.length < 6) {
      setStatus('error');
      setMessage('密码长度不能少于 6 位。');
      return;
    }

    setLoading(true);
    setStatus('idle');
    setMessage('');

    try {
      if (isRegisterMode) {
        // Register new Admin
        const { data, error } = await supabase.auth.signUp({
          email,
          password
        });

        if (error) throw error;
        
        // Check if confirmation mail is required
        if (data.user && data.session === null) {
          setStatus('success');
          setMessage('注册成功！请查收您的电子邮箱以确认注册（若 Supabase 未启用确认信，可直接尝试登录）。');
        } else if (data.session) {
          setStatus('success');
          setMessage('注册并登录成功！正在跳转至后台...');
          setTimeout(() => {
            router.push('/dashboard');
            router.refresh();
          }, 1500);
        }
      } else {
        // Sign In
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        setStatus('success');
        setMessage('登录成功！正在跳转...');
        
        setTimeout(() => {
          router.push('/dashboard');
          router.refresh();
        }, 1200);
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setStatus('error');
      setMessage(err.message || '操作失败，请检查您的凭证或网络。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={`${styles.loginCard} glass`}>
        <div className={styles.header}>
          <h1 className={`${styles.title} text-gradient`}>
            {isRegisterMode ? '创建管理员账号' : '管理员登录'}
          </h1>
          <p className={styles.subtitle}>
            {isRegisterMode
              ? '注册您的专属后台账户，用于管理个人作品集'
              : '请输入您的凭证以访问管理员控制后台'}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="email">
              电子邮箱
            </label>
            <input
              className="form-input"
              type="email"
              id="email"
              placeholder="admin@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="password">
              登录密码
            </label>
            <input
              className="form-input"
              type="password"
              id="password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className={`btn btn-primary ${styles.submitBtn}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>请稍候...</span>
              </>
            ) : isRegisterMode ? (
              <>
                <UserPlus size={18} />
                <span>注册账号</span>
              </>
            ) : (
              <>
                <LogIn size={18} />
                <span>立即登录</span>
              </>
            )}
          </button>
        </form>

        {status === 'success' && (
          <div className={`${styles.msg} ${styles.success}`}>
            <CheckCircle size={18} />
            <span>{message}</span>
          </div>
        )}

        {status === 'error' && (
          <div className={`${styles.msg} ${styles.error}`}>
            <AlertCircle size={18} />
            <span>{message}</span>
          </div>
        )}

        <div className={styles.toggleContainer}>
          {isRegisterMode ? '已有管理员账号？' : '首次使用没有账号？'}
          <button
            type="button"
            className={styles.toggleBtn}
            onClick={() => {
              setIsRegisterMode(!isRegisterMode);
              setStatus('idle');
              setMessage('');
            }}
            disabled={loading}
          >
            {isRegisterMode ? '立即登录' : '注册一个'}
          </button>
        </div>
      </div>
    </div>
  );
}

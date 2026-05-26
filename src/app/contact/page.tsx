'use client';

import React, { useState } from 'react';
import { Mail, MapPin, Clock, Send, CheckCircle, AlertCircle, Loader2, Phone, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import styles from './contact.module.css';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic Validation
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus('error');
      setErrorMessage('请填写所有必填字段（姓名、电子邮箱、留言内容）。');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setStatus('error');
      setErrorMessage('请输入有效的电子邮箱地址。');
      return;
    }

    setStatus('loading');

    try {
      const { error } = await supabase
        .from('messages')
        .insert([
          {
            name: formData.name.trim(),
            email: formData.email.trim(),
            subject: formData.subject.trim() || '无主题',
            message: formData.message.trim()
          }
        ]);

      if (error) throw error;

      setStatus('success');
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    } catch (err: any) {
      console.error('Failed to send message to Supabase:', err);
      setStatus('error');
      setErrorMessage(err.message || '网络连接失败，请稍后重试。');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={`${styles.title} text-gradient`}>联系我</h1>
        <p className={styles.subtitle}>
          有合作意向、工作机会，或者只是想交个朋友？请在下方留言，我收到邮件后会尽快给您回复！
        </p>
      </div>

      <div className={styles.grid}>
        {/* Contact Info Card */}
        <div className={`${styles.infoCard} glass`}>
          <div>
            <h2 className={styles.infoTitle}>联络资讯</h2>
            <p className={styles.infoDesc}>
              您可以通过表单留言，或者直接通过下方的通讯方式与我取得联系。
            </p>
          </div>

          <div className={styles.infoList}>
            <div className={styles.infoItem}>
              <div className={styles.infoIcon}>
                <Mail size={20} />
              </div>
              <div>
                <div className={styles.infoLabel}>电子邮箱</div>
                <div className={styles.infoValue}>
                  <a href="mailto:49769234@qq.com">49769234@qq.com</a>
                </div>
              </div>
            </div>

            <div className={styles.infoItem}>
              <div className={styles.infoIcon}>
                <Phone size={20} />
              </div>
              <div>
                <div className={styles.infoLabel}>联系电话</div>
                <div className={styles.infoValue}>
                  <a href="tel:13761103826">13761103826</a>
                </div>
              </div>
            </div>

            <div className={styles.infoItem}>
              <div className={styles.infoIcon}>
                <MessageCircle size={20} />
              </div>
              <div>
                <div className={styles.infoLabel}>微信联络</div>
                <div className={styles.infoValue}>wang13761103826</div>
              </div>
            </div>

            <div className={styles.infoItem}>
              <div className={styles.infoIcon}>
                <MapPin size={20} />
              </div>
              <div>
                <div className={styles.infoLabel}>工作地点</div>
                <div className={styles.infoValue}>中国 · 上海</div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className={`${styles.formCard} glass`}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name" className="form-label">
                您的姓名 <span style={{ color: 'var(--accent-pink)' }}>*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                placeholder="如何称呼您？"
                className="form-input"
                value={formData.name}
                onChange={handleChange}
                disabled={status === 'loading'}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                电子邮箱 <span style={{ color: 'var(--accent-pink)' }}>*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                placeholder="您最常用的联系邮箱？"
                className="form-input"
                value={formData.email}
                onChange={handleChange}
                disabled={status === 'loading'}
              />
            </div>

            <div className="form-group">
              <label htmlFor="subject" className="form-label">
                留言主题
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                placeholder="例如：关于项目合作"
                className="form-input"
                value={formData.subject}
                onChange={handleChange}
                disabled={status === 'loading'}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label htmlFor="message" className="form-label">
                留言内容 <span style={{ color: 'var(--accent-pink)' }}>*</span>
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={5}
                placeholder="请详细描述您的想法、合作意向或咨询内容..."
                className="form-input"
                style={{ resize: 'vertical' }}
                value={formData.message}
                onChange={handleChange}
                disabled={status === 'loading'}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary styles.submitBtn"
              style={{ width: '100%', height: '48px', gap: '0.75rem' }}
              disabled={status === 'loading'}
            >
              {status === 'loading' ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>正在发送...</span>
                </>
              ) : (
                <>
                  <Send size={18} />
                  <span>发送留言</span>
                </>
              )}
            </button>
          </form>

          {/* Form Submit State Messages */}
          {status === 'success' && (
            <div className={`${styles.statusMsg} ${styles.statusSuccess}`}>
              <CheckCircle size={18} />
              <span>留言成功发送！我将尽快与您取得联系。</span>
            </div>
          )}

          {status === 'error' && (
            <div className={`${styles.statusMsg} ${styles.statusError}`}>
              <AlertCircle size={18} />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

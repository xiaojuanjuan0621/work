'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, LayoutDashboard, LogIn, LogOut } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import styles from './Header.module.css';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const navItems = [
    { name: '首页', path: '/' },
    { name: '作品展示', path: '/projects' },
    { name: '个人博客', path: '/articles' },
    { name: '联系我', path: '/contact' },
  ];

  return (
    <div className={styles.headerWrapper}>
      <header className={styles.header}>
        {/* Logo */}
        <Link href="/" className={styles.logo}>
          Wangjuan<span className={styles.logoDot}></span>
        </Link>

        {/* Desktop Nav */}
        <nav className={styles.nav}>
          {navItems.map((item) => {
            const isActive = pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Actions / Auth */}
        <div className={styles.actions}>
          {user ? (
            <>
              <Link href="/dashboard" className={styles.dashboardBtn}>
                <LayoutDashboard size={16} />
                <span>后台</span>
              </Link>
              <button onClick={handleLogout} className={styles.dashboardBtn} style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.2)' }} title="退出登录">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <Link href="/login" className={styles.dashboardBtn} style={{ background: 'var(--grad-primary)', border: 'none' }}>
              <LogIn size={16} />
              <span>登录</span>
            </Link>
          )}

          {/* Mobile Toggle */}
          <button
            className={styles.mobileMenuToggle}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Nav Menu */}
        {mobileMenuOpen && (
          <div className={`${styles.nav} ${styles.navActive}`}>
            {navItems.map((item) => {
              const isActive = pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>
        )}
      </header>
    </div>
  );
}

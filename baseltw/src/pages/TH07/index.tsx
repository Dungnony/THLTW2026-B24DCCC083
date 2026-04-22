import { useState } from 'react';
import { Layout, Menu } from 'antd';
import { initialPosts, initialTags } from './Mock/Data';
import type { ITag } from './Compenents/Home';
import './index.less';

import Home from './Compenents/Home';
import PostDetail from './Compenents/PostDetail';
import PostManage from './Compenents/PostManage';
import About from './Compenents/About';
import TagManage from './Compenents/TagManage';

const { Header, Content, Footer } = Layout;

export default function Index() {
  const [posts, setPosts] = useState(initialPosts);
  const [tags, setTags] = useState<ITag[]>(initialTags);
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [selectedPostSlug, setSelectedPostSlug] = useState<string | null>(null);

  const handleViewPost = (slug: string) => {
    setPosts((prev) => prev.map((p) => (p.slug === slug ? { ...p, views: p.views + 1 } : p)));
    setSelectedPostSlug(slug);
  };


  const renderContent = () => {
    if (selectedPostSlug) {
      return (
        <PostDetail 
          posts={posts} 
          onGoBack={() => setSelectedPostSlug(null)}
          slugParam={selectedPostSlug} 
          onViewPost={handleViewPost}
        />
      );
    }

    switch (currentTab) {
      case 'home':
        return <Home posts={posts} tags={tags} onViewPost={handleViewPost} />;
      case 'admin-posts':
        return <PostManage posts={posts} setPosts={setPosts} tags={tags} />;
      case 'admin-tags':
        return <TagManage tags={tags} setTags={setTags} posts={posts} />;
      case 'about':
        return <About />;
      default:
        return <Home posts={posts} tags={tags} onViewPost={handleViewPost} />;
    }
  };

  return (
    <Layout className="th07-layout">
      <Header className="th07-header">
        <div className="th07-logo">
          <span></span> Blog
        </div>
        <Menu 
          theme="light" 
          mode="horizontal" 
          selectedKeys={selectedPostSlug ? [] : [currentTab]}
          onClick={(e) => {
            setCurrentTab(e.key);
            setSelectedPostSlug(null);
          }}
          className="th07-menu"
        >
          <Menu.Item key="home">Trang chủ</Menu.Item>
          <Menu.Item key="about">Giới thiệu</Menu.Item>
          <Menu.Item key="admin-posts">Quản lý Bài viết</Menu.Item>
          <Menu.Item key="admin-tags">Quản lý Thẻ</Menu.Item>
        </Menu>
      </Header>
      
      <Content className="th07-content">
        {renderContent()}
      </Content>
      
      <Footer className="th07-footer">
        Personal Blog ©2026 
      </Footer>
    </Layout>
  );
}
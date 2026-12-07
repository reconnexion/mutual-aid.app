import { useState, type ReactNode } from 'react';
import { Button, Layout, Typography } from 'antd';
import { HeartFilled, PlusOutlined } from '@ant-design/icons';
import { useGetIdentity, useTranslate } from '@refinedev/core';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { AntdBackgroundChecks } from '@activitypods/refine-providers/antd-background-checks';

import AnnonceComposer from './AnnonceComposer';
import UserMenu from './UserMenu';
import ComposerContext, { type ComposerRequest } from '../context/ComposerContext';
import MobileNavContext from '../context/MobileNavContext';
import useAnnonces from '../hooks/useAnnonces';
import useIsMobile from '../hooks/useIsMobile';
import useOwnActor from '../hooks/useOwnActor';
import { FILTER_ROWS, matchesFilter, type FilterId } from '../config/filters';
import { FILTER_ICON } from '../config/icons';
import { APP_NAME, DONATION_URL } from '../config/env';
import { authProvider } from '../providers';
import { HEADER_HEIGHT } from '../config/layout';
import type { Identity } from '../types';

const { Sider, Content } = Layout;
const { Text } = Typography;

/** Two-pane chrome around every authenticated page, wrapped — like welcometomyplace's
 *  `PageLayout` — in `AntdBackgroundChecks`, which refuses to render the app while the backend
 *  is offline, sends the user back through the consent screen when the app's access needs
 *  changed, and checks the backend is listening to the user's inbox and outbox (it needs both:
 *  `invitation.service.js` reacts to shares/comments emitted from the outbox and received in the
 *  inbox). */
const AppShell = ({ children }: { children: ReactNode }) => {
  const translate = useTranslate();
  const { data: identity } = useGetIdentity<Identity>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [composerRequest, setComposerRequest] = useState<ComposerRequest | null>(null);
  const isMobile = useIsMobile();
  // Mobile only: which of the two panes is showing right now (desktop always shows both).
  // Pages aren't rendered while the categories show, so a direct link must start on the content.
  const [mobileShowContent, setMobileShowContent] = useState(() => location.pathname !== '/annonces' || searchParams.has('filter'));
  const { items } = useAnnonces();
  // `listeningTo` is empty until the actor document is loaded; the checks re-run once it is.
  const { data: ownActor } = useOwnActor();
  const listeningTo = [ownActor?.inbox, ownActor?.outbox].filter((uri): uri is string => !!uri);

  const activeFilter = (searchParams.get('filter') as FilterId) || 'all';

  const countFor = (filter: FilterId) => items.filter(a => matchesFilter(a, filter, identity?.id)).length;

  const selectFilter = (id: FilterId) => {
    navigate({ pathname: '/annonces', search: id === 'all' ? '' : `?filter=${id}` });
    setMobileShowContent(true);
  };

  const openComposer = (request?: Partial<ComposerRequest>) =>
    setComposerRequest({ mode: 'create', kind: 'offer', ...request });

  const sidebar = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div
        className="app-header-gradient"
        style={{
          flex: `0 0 ${HEADER_HEIGHT}px`,
          height: HEADER_HEIGHT,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '0 16px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🤝</span>
          <Text strong className="app-brand" style={{ color: '#fff', fontSize: 24 }}>
            {APP_NAME}
          </Text>
        </div>
        <UserMenu />
      </div>

      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: '12px 8px' }}>
        {FILTER_ROWS.map(row => {
          const active = activeFilter === row.id;
          return (
            <div
              key={row.id}
              onClick={() => selectFilter(row.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                marginTop: row.bold ? 6 : 0,
                borderRadius: 6,
                cursor: 'pointer',
                background: active ? '#e6f4ff' : 'transparent',
                lineHeight: '20px'
              }}
            >
              {/* Same 14px width as the icons, so every label lines up. */}
              {row.indent && <span style={{ flex: '0 0 14px' }} />}
              {FILTER_ICON[row.id] && <span style={{ flex: '0 0 14px', fontSize: 14, color: 'rgba(0,0,0,0.65)', display: 'inline-flex' }}>{FILTER_ICON[row.id]}</span>}
              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: 14,
                  fontWeight: row.bold ? 600 : 400,
                  color: 'rgba(0,0,0,0.88)'
                }}
              >
                {translate(row.labelKey)}
              </span>
              <Text type="secondary" style={{ fontSize: 12, lineHeight: '20px' }}>
                {countFor(row.id)}
              </Text>
            </div>
          );
        })}
      </div>

      <div style={{ flex: '0 0 auto', padding: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} block onClick={() => openComposer()} style={{ height: 42 }}>
          {translate('app.post_ad')}
        </Button>
        {DONATION_URL && (
          <Button
            type="text"
            size="small"
            icon={<HeartFilled style={{ color: '#ff4d4f' }} />}
            href={DONATION_URL}
            target="_blank"
            rel="noopener noreferrer"
            block
            style={{ marginTop: 8, color: 'rgba(0,0,0,0.88)' }}
          >
            {translate('app.support')}
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <AntdBackgroundChecks authProvider={authProvider} listeningTo={listeningTo}>
      <ComposerContext.Provider value={{ openComposer }}>
        <MobileNavContext.Provider
          value={{ showSidebar: () => setMobileShowContent(false) }}
        >
          <Layout style={{ minHeight: '100vh' }}>
            {isMobile ? (
              mobileShowContent ? (
                <Content style={{ background: '#f5f5f5', height: '100vh', overflow: 'hidden', width: '100%' }}>
                  {children}
                </Content>
              ) : (
                <div style={{ width: '100%', background: '#fff' }}>{sidebar}</div>
              )
            ) : (
              <>
                <Sider width={360} theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
                  {sidebar}
                </Sider>
                <Content style={{ background: '#f5f5f5', height: '100vh', overflow: 'hidden' }}>{children}</Content>
              </>
            )}
            {composerRequest && (
              <AnnonceComposer
                open
                mode={composerRequest.mode}
                kind={composerRequest.kind}
                annonce={composerRequest.annonce}
                initialTitle={composerRequest.initialTitle}
                onClose={() => setComposerRequest(null)}
              />
            )}
          </Layout>
        </MobileNavContext.Provider>
      </ComposerContext.Provider>
    </AntdBackgroundChecks>
  );
};

export default AppShell;

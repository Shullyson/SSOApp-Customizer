import * as React from 'react';
import styles from './SidePanel.module.scss';
import Chat from '../Chat/Chat';
import { ISidePanelProps } from '../../models/ISidebarAgentProperties';

export default class SidePanel extends React.Component<ISidePanelProps> {
  public render(): React.ReactElement {
    const { isOpen, properties, currentUserLogin, baseUrl, onDismiss, onNewConversation, chatKey } = this.props;
    const agentTitle = properties.agentTitle || 'Copilot Studio Agent';

    return (
      <>
        <div className={`${styles.sidePanel} ${isOpen ? styles.open : ''}`}>
          <div className={styles.chatContainer}>
            <div className={styles.titleBar}>
              <h3 className={styles.title}>{agentTitle}</h3>
              <div className={styles.buttonGroup}>
                <button
                  className={styles.iconButton}
                  aria-label="Start new conversation"
                  onClick={onNewConversation}
                  title="Start new conversation"
                >
                  <NewChatIcon />
                </button>
                <button
                  className={styles.iconButton}
                  aria-label="Hide panel"
                  onClick={onDismiss}
                  title="Hide panel"
                >
                  <ChevronRightIcon />
                </button>
              </div>
            </div>
            
            <div className={styles.chatWrapper}>
              <Chat
                key={chatKey}
                appClientId={properties.appClientId}
                tenantId={properties.tenantId}
                environmentId={properties.environmentId}
                agentIdentifier={properties.agentIdentifier}
                directConnectUrl={properties.directConnectUrl}
                showTyping={properties.showTyping}
                currentUserLogin={currentUserLogin}
                baseUrl={baseUrl}  
              />
            </div>
          </div>
        </div>
        
        {isOpen && <div className={styles.overlay} onClick={onDismiss} />}
      </>
    );
  }
}

function NewChatIcon(props: React.SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M10.5 2C15.1944 2 19 5.80558 19 10.5C19 15.1944 15.1944 19 10.5 19C8.76472 19 7.11922 18.4543 5.75373 17.4816L2.49213 18.5078C2.08002 18.6317 1.65087 18.4024 1.52705 17.9903C1.48179 17.8421 1.48179 17.6842 1.52705 17.536L2.5527 14.2752C1.57831 12.9086 1.0317 11.2612 1.0317 9.52322C1.08606 5.05327 4.99567 1.31044 9.46027 1.03543C9.80475 1.01197 10.1513 1 10.5 1V2Z" fill="currentColor"/>
      {/* …rest of path(s) … */}
    </svg>
  );
}

function ChevronRightIcon(props: React.SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M10.2929 3.29289C10.6834 2.90237 11.3166 2.90237 11.7071 3.29289L17.7071 9.29289C18.0976 9.68342 18.0976 10.3166 17.7071 10.7071L11.7071 16.7071C11.3166 17.0976 10.6834 17.0976 10.2929 16.7071C9.90237 16.3166 9.90237 15.6834 10.2929 15.2929L15.5858 10L10.2929 4.70711C9.90237 4.31658 9.90237 3.68342 10.2929 3.29289Z" fill="currentColor"/>
    </svg>
  );
}
/**
 * Messages Page Module
 * Handles all messaging functionality
 */

const Messages = {
    initialized: false,
    currentConversation: null,

    init() {
        if (this.initialized) {
            this.refresh();
            return;
        }

        this.setupEventListeners();
        this.initialized = true;
        this.refresh();
    },

    refresh() {
        this.renderConversations();
        this.updateBadge();

        if (this.currentConversation) {
            const conversation = Data.messages.find((item) => item.id === this.currentConversation);
            if (conversation) {
                this.openConversation(this.currentConversation);
            }
        }
    },

    setupEventListeners() {
        document.getElementById('conversationSearch')?.addEventListener('input', Components.debounce((event) => {
            this.filterConversations(event.target.value);
        }, 250));

        const messageInput = document.getElementById('messageInput');
        messageInput?.addEventListener('input', (event) => {
            this.autoResizeTextarea(event.target);
        });

        messageInput?.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                this.sendMessage();
            }
        });

        document.getElementById('sendMessageBtn')?.addEventListener('click', () => this.sendMessage());
    },

    renderConversations() {
        const container = document.getElementById('conversationsList');
        if (!container) return;

        const currentUser = Data.getCurrentUserName();
        const conversations = [...Data.messages].sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity));

        if (conversations.length === 0) {
            container.innerHTML = `<p style="padding:20px;text-align:center;color:var(--text-tertiary);">${I18n.t('common.noData', 'No conversations yet')}</p>`;
            return;
        }

        container.innerHTML = conversations.map((conversation) => {
            const client = Data.getClient(conversation.clientId);
            const lastMessage = conversation.messages[conversation.messages.length - 1];
            const hasUnread = lastMessage && !lastMessage.read && lastMessage.sender !== currentUser;

            return `
                <button class="conversation-item ${this.currentConversation === conversation.id ? 'active' : ''}"
                        type="button"
                        data-conversation-id="${conversation.id}">
                    <div class="conversation-avatar">
                        <div class="avatar avatar-md" style="background-color:${client?.avatar || '#2563EB'};color:var(--text-inverse);">
                            ${Components.getInitials(client?.name || '?')}
                        </div>
                        ${hasUnread ? '<div class="conversation-unread"></div>' : ''}
                    </div>
                    <div class="conversation-info">
                        <div class="conversation-name">${Components.escapeHtml(client?.name || I18n.t('common.unknown', 'Unknown'))}</div>
                        <div class="conversation-preview">${Components.escapeHtml(lastMessage?.text || '')}</div>
                    </div>
                    <div class="conversation-meta">
                        <span class="conversation-time">${lastMessage ? Components.formatRelativeTime(new Date(lastMessage.timestamp)) : ''}</span>
                    </div>
                </button>
            `;
        }).join('');

        container.querySelectorAll('.conversation-item').forEach((item) => {
            item.addEventListener('click', () => {
                this.openConversation(item.dataset.conversationId);
            });
        });
    },

    filterConversations(query) {
        const normalized = query.toLowerCase();
        document.querySelectorAll('.conversation-item').forEach((item) => {
            const name = item.querySelector('.conversation-name')?.textContent.toLowerCase() || '';
            const preview = item.querySelector('.conversation-preview')?.textContent.toLowerCase() || '';
            item.style.display = name.includes(normalized) || preview.includes(normalized) ? '' : 'none';
        });
    },

    openConversation(conversationId) {
        this.currentConversation = conversationId;
        const conversation = Data.messages.find((item) => item.id === conversationId);
        if (!conversation) return;

        const client = Data.getClient(conversation.clientId);

        document.querySelectorAll('.conversation-item').forEach((item) => {
            item.classList.toggle('active', item.dataset.conversationId === conversationId);
        });

        const threadHeader = document.getElementById('threadHeader');
        if (threadHeader) {
            threadHeader.innerHTML = `
                <div class="thread-user">
                    <div class="thread-avatar" style="background-color:${client?.avatar || '#2563EB'};">${Components.getInitials(client?.name || '?')}</div>
                    <div class="thread-user-info">
                        <span class="thread-user-name">${Components.escapeHtml(client?.name || I18n.t('common.unknown', 'Unknown'))}</span>
                        <span class="thread-user-status">${conversation.messages.length} ${I18n.t('messages.title', 'messages').toLowerCase()}</span>
                    </div>
                </div>
                <div class="thread-actions">
                    <button class="btn btn-icon" type="button" aria-label="${I18n.t('messages.moreOptions', 'More options')}">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
                    </button>
                </div>
            `;
        }

        document.getElementById('threadMessages')?.style.removeProperty('display');
        document.getElementById('threadComposer')?.style.removeProperty('display');

        const currentUser = Data.getCurrentUserName();
        conversation.messages.forEach((message) => {
            if (message.sender !== currentUser) {
                message.read = true;
            }
        });

        this.renderMessages(conversation);
        this.renderConversations();
        this.updateBadge();
    },

    renderMessages(conversation) {
        const container = document.getElementById('threadMessages');
        if (!container) return;

        const currentUser = Data.getCurrentUserName();
        container.innerHTML = conversation.messages.map((message) => {
            const isSent = message.sender === currentUser;
            return `
                <div class="message ${isSent ? 'sent' : 'received'}">
                    <div class="message-avatar" style="background-color:${isSent ? 'var(--color-primary)' : 'var(--color-secondary)'};">
                        ${Components.getInitials(message.sender)}
                    </div>
                    <div class="message-content">
                        <div class="message-text">${Components.escapeHtml(message.text)}</div>
                        <div class="message-time">${Components.formatRelativeTime(new Date(message.timestamp))}</div>
                    </div>
                </div>
            `;
        }).join('');

        container.scrollTop = container.scrollHeight;
    },

    sendMessage() {
        const input = document.getElementById('messageInput');
        if (!input || !this.currentConversation) return;

        const text = input.value.trim();
        if (!text) return;

        const conversation = Data.messages.find((item) => item.id === this.currentConversation);
        if (!conversation) return;

        const currentUser = Data.getCurrentUserName();
        const newMessage = {
            id: Components.generateId('msg'),
            sender: currentUser,
            text,
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
            read: true
        };

        conversation.messages.push(newMessage);
        conversation.lastActivity = newMessage.timestamp;

        input.value = '';
        this.autoResizeTextarea(input);

        this.renderMessages(conversation);
        this.renderConversations();

        setTimeout(() => {
            this.simulateResponse(conversation);
        }, 1800);

        Components.toast(I18n.t('alerts.messageSent', 'Message sent.'), 'success');
    },

    simulateResponse(conversation) {
        const client = Data.getClient(conversation.clientId);
        if (!client) return;

        const responses = [
            'Thanks for the update. We will review internally and confirm.',
            'Looks good from our side. Please proceed with the next step.',
            'Can you share a short recap before tomorrow\'s meeting?',
            'Great progress. Let\'s keep the current timeline.',
            'Received. I\'ll coordinate with our stakeholders and reply shortly.'
        ];

        const responseText = responses[Math.floor(Math.random() * responses.length)];

        conversation.messages.push({
            id: Components.generateId('msg'),
            sender: client.contact,
            text: responseText,
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
            read: false
        });
        conversation.lastActivity = new Date().toISOString().replace('T', ' ').slice(0, 16);

        if (this.currentConversation === conversation.id) {
            this.renderMessages(conversation);
        }

        this.renderConversations();
        this.updateBadge();
        Components.toast(`${I18n.t('alerts.newMessageFrom', 'New message from')} ${client.name}`, 'info');
    },

    autoResizeTextarea(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    },

    updateBadge() {
        const badge = document.getElementById('messagesBadge');
        if (!badge) return;

        const unreadCount = Data.getUnreadMessagesCount();
        if (unreadCount > 0) {
            badge.textContent = String(unreadCount);
            badge.style.display = '';
        } else {
            badge.style.display = 'none';
        }
    }
};

window.Messages = Messages;

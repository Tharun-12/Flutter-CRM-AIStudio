import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  FileText,
  Info,
  MessageSquarePlus,
  Paperclip,
  Search,
  Send,
  StickyNote,
  Zap,
} from 'lucide-react';
import { Avatar, ModalSheet, inputClass } from '../../common/components/UiPrimitives';
import { formatINR, formatTimeIN } from '../../core/utils/formatters';
import { ConversationStatus } from '../../models/types';
import { WHATSAPP_QUICK_REPLIES, WHATSAPP_TEMPLATES } from '../../repositories/mockData';
import { useCrm } from '../../store/CrmContext';

type InboxFilter = 'all' | 'unread' | 'mine' | 'unassigned' | 'resolved';

export const InboxScreen: React.FC = () => {
  const {
    conversations,
    customers,
    employees,
    currentUser,
    selectedConversationId,
    setSelectedConversationId,
    sendMessage,
    markConversationRead,
    toggleConversationResolved,
    assignConversation,
    getEmployeeName,
    getCustomerOutstanding,
    setSelectedCustomerId,
    setActiveTab,
    notify,
  } = useCrm();

  const [filter, setFilter] = useState<InboxFilter>('all');
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [internalMode, setInternalMode] = useState(false);
  const [showMobileThread, setShowMobileThread] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const filteredConversations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conversations
      .filter((conv) => {
        if (filter === 'unread') return conv.unreadCount > 0;
        if (filter === 'mine') return conv.assignedEmployeeId === currentUser.id;
        if (filter === 'unassigned') return !conv.assignedEmployeeId;
        if (filter === 'resolved') return conv.status === ConversationStatus.Resolved;
        return true;
      })
      .filter((conv) => {
        if (!q) return true;
        const cust = customers.find((c) => c.id === conv.customerId);
        return (
          cust?.name.toLowerCase().includes(q) ||
          cust?.contactPerson.toLowerCase().includes(q) ||
          conv.messages.some((m) => m.text.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.lastMessageTime.localeCompare(a.lastMessageTime));
  }, [conversations, customers, currentUser.id, filter, query]);

  const activeConv =
    conversations.find((c) => c.id === selectedConversationId) || filteredConversations[0] || null;
  const activeCustomer = activeConv ? customers.find((c) => c.id === activeConv.customerId) : null;

  const handleOpenConv = (convId: string) => {
    setSelectedConversationId(convId);
    markConversationRead(convId);
    setShowMobileThread(true);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;
    sendMessage(activeConv.id, draft, internalMode ? 'internal' : 'agent');
    setDraft('');
  };

  const filterTabs: { id: InboxFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread' },
    { id: 'mine', label: 'Assigned to me' },
    { id: 'unassigned', label: 'Unassigned' },
    { id: 'resolved', label: 'Resolved' },
  ];

  return (
    <div className="space-y-4 pb-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs text-slate-500">Simulated inbox preview · Ready for WhatsApp Business Cloud API</p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display tracking-tight mt-0.5">
            WhatsApp Inbox
          </h1>
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px] h-[calc(100vh-220px)] max-h-[760px]">
        {/* Conversation List */}
        <div
          className={`lg:col-span-4 border-r border-slate-200 flex flex-col min-h-0 ${
            showMobileThread ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-3.5 border-b border-slate-100 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search chats..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-brand-600"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {filterTabs.map((ft) => (
                <button
                  key={ft.id}
                  type="button"
                  onClick={() => setFilter(ft.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    filter === ft.id ? 'bg-brand-800 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {ft.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-y-auto flex-1 divide-y divide-slate-100">
            {filteredConversations.length === 0 ? (
              <p className="p-6 text-xs text-slate-400 text-center">No conversations in this view.</p>
            ) : (
              filteredConversations.map((conv) => {
                const cust = customers.find((c) => c.id === conv.customerId);
                const last = conv.messages[conv.messages.length - 1];
                const isActive = activeConv?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleOpenConv(conv.id)}
                    className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors ${
                      isActive ? 'bg-brand-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <Avatar name={cust?.name ?? 'Customer'} tone="emerald" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900 truncate">{cust?.name ?? 'Unknown'}</p>
                        <span className="text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
                          {formatTimeIN(conv.lastMessageTime)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {last ? last.text : 'No messages yet'}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-[10px] text-slate-400 truncate">
                          {getEmployeeName(conv.assignedEmployeeId)} · {conv.status}
                        </span>
                        {conv.unreadCount > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-700 text-white text-[10px] font-mono font-semibold flex items-center justify-center">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Active Conversation Thread */}
        <div
          className={`lg:col-span-8 flex flex-col min-h-0 bg-[#F7F9FC] ${
            showMobileThread ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {activeConv && activeCustomer ? (
            <>
              {/* Thread Header */}
              <div className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setShowMobileThread(false)}
                    className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100"
                    aria-label="Back to chats"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <Avatar name={activeCustomer.name} size="sm" tone="emerald" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{activeCustomer.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {activeCustomer.contactPerson} · <span className="font-mono">{activeCustomer.phone}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <select
                    value={activeConv.assignedEmployeeId ?? ''}
                    onChange={(e) => assignConversation(activeConv.id, e.target.value || null)}
                    aria-label="Assign conversation"
                    className="hidden sm:block px-2.5 py-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-600"
                  >
                    <option value="">Unassigned</option>
                    {employees.map((e) => (
                      <option key={e.id} value={e.id}>{e.name}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => toggleConversationResolved(activeConv.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      activeConv.status === ConversationStatus.Resolved
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {activeConv.status === ConversationStatus.Resolved ? 'Resolved' : 'Mark Resolved'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowInfo(true)}
                    aria-label="Customer info"
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                {activeConv.messages.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">
                    Start a simulated conversation with {activeCustomer.name} below.
                  </div>
                ) : (
                  activeConv.messages.map((msg) => {
                    if (msg.sender === 'internal') {
                      return (
                        <div
                          key={msg.id}
                          className="max-w-md mx-auto bg-amber-50 border border-amber-200/80 rounded-xl px-3.5 py-2 text-xs text-amber-900"
                        >
                          <p className="font-semibold text-[11px] mb-0.5 flex items-center gap-1">
                            <StickyNote className="w-3 h-3" /> Internal note · {msg.authorName}
                          </p>
                          <p>{msg.text}</p>
                        </div>
                      );
                    }
                    const isAgent = msg.sender === 'agent';
                    return (
                      <div key={msg.id} className={`flex ${isAgent ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed border ${
                            isAgent
                              ? 'bg-[#DCFCE7] border-emerald-200/70 text-slate-900 rounded-tr-md'
                              : 'bg-white border-slate-200/80 text-slate-900 rounded-tl-md'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                          <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-500 font-mono tabular-nums">
                            <span>{formatTimeIN(msg.timestamp)}</span>
                            {isAgent &&
                              (msg.status === 'read' ? (
                                <CheckCheck className="w-3.5 h-3.5 text-brand-600" />
                              ) : (
                                <Check className="w-3.5 h-3.5 text-slate-400" />
                              ))}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Composer */}
              <div className="p-3 bg-white border-t border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setInternalMode(false)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                        !internalMode ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      WhatsApp Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => setInternalMode(true)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                        internalMode ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      Internal Note
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setShowQuickReplies(true)}
                      title="Quick replies"
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                    >
                      <Zap className="w-3.5 h-3.5" /> Quick
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTemplates(true)}
                      title="Message templates"
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                    >
                      <FileText className="w-3.5 h-3.5" /> Templates
                    </button>
                    <button
                      type="button"
                      onClick={() => notify('Simulated attachment picker ready for media upload API', 'info')}
                      title="Attach file"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={
                      internalMode
                        ? 'Write an internal note visible only to your team...'
                        : 'Type a simulated WhatsApp message...'
                    }
                    className={inputClass}
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className={`min-h-[42px] px-4 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                      internalMode ? 'bg-amber-700 hover:bg-amber-800' : 'bg-emerald-700 hover:bg-emerald-800'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{internalMode ? 'Save Note' : 'Send'}</span>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <MessageSquarePlus className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-sm font-medium text-slate-600">Select a conversation</p>
              <p className="text-xs text-slate-400 mt-1">Choose a customer thread from the left to view messages.</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Replies Sheet */}
      <ModalSheet open={showQuickReplies} onClose={() => setShowQuickReplies(false)} title="Quick Replies">
        <div className="space-y-2">
          {WHATSAPP_QUICK_REPLIES.map((qr) => (
            <button
              key={qr}
              type="button"
              onClick={() => {
                setDraft(qr);
                setInternalMode(false);
                setShowQuickReplies(false);
              }}
              className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-brand-300 hover:bg-brand-50/40 text-xs text-slate-700 leading-relaxed transition-colors"
            >
              {qr}
            </button>
          ))}
        </div>
      </ModalSheet>

      {/* Templates Sheet */}
      <ModalSheet open={showTemplates} onClose={() => setShowTemplates(false)} title="Message Templates">
        <div className="space-y-2.5">
          {WHATSAPP_TEMPLATES.map((tpl) => {
            const hydrated = tpl.body
              .replace('{{customer_name}}', activeCustomer?.contactPerson ?? 'Customer')
              .replace('{{amount}}', formatINR(activeCustomer ? getCustomerOutstanding(activeCustomer.id) : 0))
              .replace('{{invoice_no}}', 'INV-2026-041')
              .replace('{{due_date}}', '26 Dec 2026');
            return (
              <button
                key={tpl.name}
                type="button"
                onClick={() => {
                  setDraft(hydrated);
                  setInternalMode(false);
                  setShowTemplates(false);
                }}
                className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors"
              >
                <p className="text-xs font-semibold text-slate-900">{tpl.name}</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{hydrated}</p>
              </button>
            );
          })}
        </div>
      </ModalSheet>

      {/* Customer Info Panel */}
      <ModalSheet
        open={showInfo && Boolean(activeCustomer)}
        onClose={() => setShowInfo(false)}
        title={activeCustomer?.name ?? ''}
        subtitle="Customer Account Summary"
        footer={
          activeCustomer && (
            <button
              type="button"
              onClick={() => {
                setSelectedCustomerId(activeCustomer.id);
                setActiveTab('customers');
                setShowInfo(false);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-brand-800 hover:bg-brand-900 rounded-xl"
            >
              Open Full Customer Profile
            </button>
          )
        }
      >
        {activeCustomer && (
          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Contact Person</span>
              <span className="text-slate-900 font-medium">{activeCustomer.contactPerson}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Phone</span>
              <span className="font-mono text-slate-900">{activeCustomer.phone}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Outstanding Balance</span>
              <span className="font-mono font-bold text-amber-700">
                {formatINR(getCustomerOutstanding(activeCustomer.id))}
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Assigned Agent</span>
              <span className="text-slate-900">{getEmployeeName(activeConv?.assignedEmployeeId ?? null)}</span>
            </div>
          </div>
        )}
      </ModalSheet>
    </div>
  );
};

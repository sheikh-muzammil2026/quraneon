"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { toast } from "react-toastify";
import { resolveApiMessage } from "@/lib/toast-utils";
import {
  MessageSquare,
  Send,
  Search,
  Plus,
  Shield,
  Check,
  CheckCheck,
  Paperclip,
  X,
  Loader2,
  RefreshCw,
  Sparkles,
  Lock,
  UserCheck,
  Trash2,
  Clock,
  ArrowLeft,
  Smile,
  Bell,
  BellOff,
} from "lucide-react";
import { getCurrentUser } from "@/lib/store";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";
import CountryFlag from "@/components/shared/CountryFlag";
import {
  isChatSoundMuted,
  setChatSoundMuted,
  unlockChatAudio,
  playIncomingMessageSound,
} from "@/lib/chat-sound";

const REACTION_EMOJIS = ["👍", "❤️", "🤲", "😂", "😮", "😢"];

export default function MessagesClient({
  sessionUser = null,
  initialConversations = [],
  initialContacts = [],
  initialPermissions = [],
  initialAllUsers = [],
}) {
  const { lang, t, locale, formatNumber } = useLanguage();
  const currentUser = sessionUser || getCurrentUser();
  const loadingInitial = false;

  const getRoleLabel = (roleKey) => {
    const meta = siteConfig.roleLabels?.[roleKey];
    if (!meta) return roleKey || t("messages.defaultUser");
    if (lang === "ar") return meta.ar || meta.en || meta.bn;
    if (lang === "bn") return meta.bn || meta.en;
    return meta.en || meta.bn;
  };

  const quickPhrases = useMemo(
    () => [
      t("messages.quickPhrase1"),
      t("messages.quickPhrase2"),
      t("messages.quickPhrase3"),
      t("messages.quickPhrase4"),
      t("messages.quickPhrase5"),
      t("messages.quickPhrase6"),
    ],
    [t]
  );

  const emojiCategories = useMemo(
    () => [
      {
        name: t("messages.emojiCatIslamic"),
        emojis: ["🤲", "🕌", "📖", "🌙", "🕋", "✨", "🌸", "🌿", "🕊️", "💚"],
      },
      {
        name: t("messages.emojiCatEmotions"),
        emojis: ["😊", "😃", "😇", "🙂", "😌", "😍", "🤩", "🤔", "🙌", "👏"],
      },
      {
        name: t("messages.emojiCatReactions"),
        emojis: ["👍", "👌", "❤️", "💯", "🎉", "💐", "⭐", "🌷", "🤝", "🙏"],
      },
    ],
    [t]
  );

  // Conversations & Contacts
  const [conversations, setConversations] = useState(initialConversations);
  const [contacts, setContacts] = useState(initialContacts);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [contactSearch, setContactSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // Chat Input
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);
  const lastTypingSentAtRef = useRef(0);
  const typingStopTimerRef = useRef(null);
  const isSelfTypingRef = useRef(false);

  // Modals
  const [newChatModalOpen, setNewChatModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [clearHistoryModalOpen, setClearHistoryModalOpen] = useState(false);
  const [clearingHistory, setClearingHistory] = useState(false);

  // Super Admin Permissions State
  const [permissionsList, setPermissionsList] = useState(initialPermissions);
  const [allUsersList, setAllUsersList] = useState(initialAllUsers);
  const [selectedUserA, setSelectedUserA] = useState("");
  const [selectedUserB, setSelectedUserB] = useState("");
  const [grantingPerm, setGrantingPerm] = useState(false);
  const [revokingId, setRevokingId] = useState(null);

  // Mobile split view toggle
  const [mobileShowChat, setMobileShowChat] = useState(false);

  // Emoji Picker & Reaction States
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeReactionMsgId, setActiveReactionMsgId] = useState(null);

  // Notification Sound Mute State (persisted in localStorage)
  const [soundMuted, setSoundMuted] = useState(() => isChatSoundMuted());

  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const isNearBottomRef = useRef(true);
  const activeConvIdRef = useRef(null);
  const fileInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const autoOpenedContactRef = useRef(null);
  const activeMsgBaselineRef = useRef({ convId: null, knownIds: new Set() });
  const convUnreadBaselineRef = useRef(
    new Map(
      (Array.isArray(initialConversations) ? initialConversations : []).map((c) => [
        String(c.id || c._id || ""),
        Number(c.unreadCount || 0),
      ])
    )
  );
  const hasConvBaselineRef = useRef(true);

  useEffect(() => {
    const handleUnlock = () => unlockChatAudio();
    const handlePrefSync = () => setSoundMuted(isChatSoundMuted());

    window.addEventListener("pointerdown", handleUnlock, { once: true });
    window.addEventListener("keydown", handleUnlock, { once: true });
    window.addEventListener("qn:chat-sound-pref", handlePrefSync);
    return () => {
      window.removeEventListener("pointerdown", handleUnlock);
      window.removeEventListener("keydown", handleUnlock);
      window.removeEventListener("qn:chat-sound-pref", handlePrefSync);
    };
  }, []);

  const handleToggleSoundMute = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    setChatSoundMuted(nextMuted);
    if (!nextMuted) {
      unlockChatAudio();
      playIncomingMessageSound({ force: true });
      toast.info(t("messages.soundUnmutedToast"));
    } else {
      toast.info(t("messages.soundMutedToast"));
    }
  };

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target)) {
        setShowEmojiPicker(false);
      }
      if (!e.target.closest(".reaction-container")) {
        setActiveReactionMsgId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const scrollToBottom = (behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  const handleChatScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    isNearBottomRef.current = scrollHeight - scrollTop - clientHeight < 60;
  };

  useEffect(() => {
    if (!activeConversation?.id) return;
    const convChanged = activeConvIdRef.current !== activeConversation.id;
    if (convChanged) {
      activeConvIdRef.current = activeConversation.id;
      isNearBottomRef.current = true;
      scrollToBottom("auto");
      return;
    }

    if (isNearBottomRef.current) {
      scrollToBottom("smooth");
    }
  }, [messages, activeConversation?.id]);

  useEffect(() => {
    const sendHeartbeat = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetch(buildApiUrl("/api/messages/heartbeat"), {
          method: "POST",
          headers: buildClientAuthHeaders(),
        }).catch(() => {});
      }
    };
    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchConversations = async (silent = false) => {
    try {
      const res = await fetch(buildApiUrl("/api/messages/conversations"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const nextList = Array.isArray(data.conversations) ? data.conversations : [];
        const myId = String(currentUser?.id || currentUser?._id || "");

        if (silent && hasConvBaselineRef.current) {
          let hasNewIncomingOtherConv = false;
          for (const conv of nextList) {
            const cid = String(conv.id || conv._id || "");
            if (!cid) continue;
            const nextUnread = Number(conv.unreadCount || 0);
            const prevUnread = convUnreadBaselineRef.current.has(cid)
              ? convUnreadBaselineRef.current.get(cid)
              : 0;
            const lastSenderId = String(conv.lastMessage?.senderId || "");
            const isFromOther = !lastSenderId || (myId && lastSenderId !== myId);

            if (nextUnread > prevUnread && isFromOther && cid !== String(activeConvIdRef.current || "")) {
              hasNewIncomingOtherConv = true;
            }
          }
          if (hasNewIncomingOtherConv) {
            playIncomingMessageSound();
          }
        }

        const nextMap = new Map();
        for (const conv of nextList) {
          const cid = String(conv.id || conv._id || "");
          if (cid) nextMap.set(cid, Number(conv.unreadCount || 0));
        }
        convUnreadBaselineRef.current = nextMap;
        hasConvBaselineRef.current = true;
        setConversations(nextList);
      }
    } catch (err) {
      if (!silent) console.error("Error fetching conversations:", err);
    }
  };

  const fetchContacts = async () => {
    try {
      const res = await fetch(buildApiUrl("/api/messages/contacts"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setContacts(data.contacts || []);
      }
    } catch (err) {
      console.error("Error fetching contacts:", err);
    }
  };

  const fetchMessages = async (convId, silent = false) => {
    if (!convId) return;
    if (!silent) setLoadingMessages(true);
    try {
      const res = await fetch(buildApiUrl(`/api/messages/${convId}`), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const nextMessages = Array.isArray(data.messages) ? data.messages : [];
        const convKey = String(convId);
        const myId = String(currentUser?.id || currentUser?._id || "");
        const myEmail = String(currentUser?.email || "").toLowerCase().trim();

        const baseline = activeMsgBaselineRef.current;
        if (silent && baseline.convId === convKey) {
          const hasNewIncoming = nextMessages.some((m) => {
            const mid = String(m.id || m._id || "");
            if (!mid || baseline.knownIds.has(mid)) return false;
            const senderId = String(m.senderId || "");
            const senderEmail = String(m.senderEmail || "").toLowerCase().trim();
            const isSelf =
              (myId && senderId && senderId === myId) ||
              (myEmail && senderEmail && senderEmail === myEmail);
            return !isSelf;
          });

          if (hasNewIncoming) {
            playIncomingMessageSound();
          }
        }

        activeMsgBaselineRef.current = {
          convId: convKey,
          knownIds: new Set(nextMessages.map((m) => String(m.id || m._id || "")).filter(Boolean)),
        };
        setMessages(nextMessages);
        setTypingUsers(Array.isArray(data.typingUsers) ? data.typingUsers : []);
        if (data.conversation?.recipient) {
          setActiveConversation((prev) =>
            prev && String(prev.id) === convKey
              ? {
                  ...prev,
                  recipient: {
                    ...(prev.recipient || {}),
                    ...data.conversation.recipient,
                  },
                }
              : prev
          );
        }
      }
    } catch (err) {
      if (!silent) console.error("Error loading messages:", err);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  const fetchPermissionsData = async () => {
    try {
      const res = await fetch(buildApiUrl("/api/messages/admin/permissions"), {
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setPermissionsList(data.permissions || []);
        setAllUsersList(data.users || []);
      }
    } catch (err) {
      console.error("Error fetching permissions:", err);
    }
  };

  const sendTypingSignal = useCallback((convId, isTyping) => {
    if (!convId) return;
    isSelfTypingRef.current = isTyping;
    fetch(buildApiUrl(`/api/messages/${convId}/typing`), {
      method: "POST",
      headers: buildClientAuthHeaders(),
      body: JSON.stringify({ isTyping }),
    }).catch(() => {});
  }, []);

  const notifyTypingActivity = useCallback(
    (nextText) => {
      const convId = activeConversation?.id;
      if (!convId) return;

      const hasText = Boolean(String(nextText || "").trim());
      if (!hasText) {
        if (typingStopTimerRef.current) {
          clearTimeout(typingStopTimerRef.current);
          typingStopTimerRef.current = null;
        }
        if (isSelfTypingRef.current) {
          sendTypingSignal(convId, false);
        }
        return;
      }

      const now = new Date().getTime();
      if (!isSelfTypingRef.current || now - lastTypingSentAtRef.current > 2500) {
        lastTypingSentAtRef.current = now;
        sendTypingSignal(convId, true);
      }

      if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
      typingStopTimerRef.current = setTimeout(() => {
        if (isSelfTypingRef.current) {
          sendTypingSignal(convId, false);
        }
      }, 3000);
    },
    [activeConversation?.id, sendTypingSignal]
  );

  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetchConversations(true);
        if (activeConversation?.id) {
          fetchMessages(activeConversation.id, true);
        }
      }
    }, 2500);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConversation?.id]);

  const handleSelectConversation = (conv) => {
    if (activeConversation?.id && isSelfTypingRef.current) {
      sendTypingSignal(activeConversation.id, false);
    }
    if (typingStopTimerRef.current) {
      clearTimeout(typingStopTimerRef.current);
      typingStopTimerRef.current = null;
    }
    setTypingUsers(Array.isArray(conv.typingUsers) ? conv.typingUsers : []);
    setActiveConversation(conv);
    setMobileShowChat(true);
    isNearBottomRef.current = true;
    fetchMessages(conv.id);
  };

  const handleStartConversationWithContact = async (contactId) => {
    try {
      const res = await fetch(buildApiUrl("/api/messages/conversations"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ recipientId: contactId }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.conversation) {
        setNewChatModalOpen(false);
        setContactSearch("");
        setActiveConversation(data.conversation);
        setMobileShowChat(true);
        fetchConversations(true);
        fetchMessages(data.conversation.id);
      } else {
        toast.error(resolveApiMessage(data.message, t("messages.errStartConv"), t));
      }
    } catch (err) {
      console.error("Error starting conversation:", err);
      toast.error(t("toasts.networkError"));
    }
  };

  useEffect(() => {
    if (!currentUser || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const contactId = params.get("contactId") || params.get("userId");
    if (!contactId || autoOpenedContactRef.current === contactId) return;

    autoOpenedContactRef.current = contactId;
    const timer = setTimeout(() => {
      handleStartConversationWithContact(contactId);
      window.history.replaceState({}, "", window.location.pathname);
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !attachment) return;
    if (!activeConversation?.id) return;

    const textToSend = inputText.trim();
    const attachmentToSend = attachment;

    if (typingStopTimerRef.current) {
      clearTimeout(typingStopTimerRef.current);
      typingStopTimerRef.current = null;
    }
    isSelfTypingRef.current = false;

    setInputText("");
    setAttachment(null);
    setSending(true);

    try {
      const res = await fetch(buildApiUrl(`/api/messages/${activeConversation.id}`), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          text: textToSend,
          attachment: attachmentToSend,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.message) {
        setMessages((prev) => [...prev, data.message]);
        isNearBottomRef.current = true;
        scrollToBottom("smooth");
        fetchConversations(true);
      } else {
        toast.error(resolveApiMessage(data.message, t("messages.errSendMsg"), t));
        setInputText(textToSend);
        setAttachment(attachmentToSend);
      }
    } catch (err) {
      console.error("Send message error:", err);
      toast.error(t("messages.errSendMsg"));
      setInputText(textToSend);
      setAttachment(attachmentToSend);
    } finally {
      setSending(false);
    }
  };

  const handleClearChatHistory = async () => {
    if (!activeConversation?.id) return;
    setClearingHistory(true);
    try {
      const res = await fetch(buildApiUrl(`/api/messages/${activeConversation.id}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("messages.historyClearedToast"));
        setMessages([]);
        setClearHistoryModalOpen(false);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConversation.id ? { ...c, lastMessage: null } : c
          )
        );
      } else {
        toast.error(resolveApiMessage(data.message, t("messages.errClearHistory"), t));
      }
    } catch (err) {
      console.error("Clear chat history error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setClearingHistory(false);
    }
  };

  const handleAttachmentUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      toast.error(t("messages.errFileMax8Mb"));
      return;
    }

    setUploadingAttachment(true);
    try {
      const fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error(t("messages.errFileRead")));
        reader.readAsDataURL(file);
      });

      const res = await fetch(buildApiUrl("/api/users/upload-avatar"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          fileData,
          fileName: file.name,
          fileSize: file.size,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.url) {
        setAttachment({
          url: data.url,
          fileName: file.name,
          type: file.type.startsWith("image/")
            ? "image"
            : file.type.startsWith("audio/")
              ? "audio"
              : "document",
        });
        toast.success(t("messages.attachUploadedToast"));
      } else {
        toast.error(resolveApiMessage(data.message, t("messages.errAttachUpload"), t));
      }
    } catch (err) {
      console.error("Attachment upload error:", err);
      toast.error(t("messages.errAttachUpload"));
    } finally {
      setUploadingAttachment(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleToggleReaction = async (messageId, emoji) => {
    if (!activeConversation?.id || !currentUser) return;

    const currentUserId = String(currentUser.id || currentUser._id);
    const userName = currentUser.name || t("messages.defaultUser");

    setMessages((prevMessages) =>
      prevMessages.map((msg) => {
        const msgKey = String(msg.id || msg._id);
        if (msgKey !== String(messageId)) return msg;

        const existing = Array.isArray(msg.reactions) ? [...msg.reactions] : [];
        const existingIdx = existing.findIndex((r) => String(r.userId) === currentUserId);

        let newReactions;
        if (existingIdx > -1) {
          if (existing[existingIdx].emoji === emoji) {
            newReactions = existing.filter((_, idx) => idx !== existingIdx);
          } else {
            newReactions = existing.map((r, idx) =>
              idx === existingIdx ? { ...r, emoji, updatedAt: new Date() } : r
            );
          }
        } else {
          newReactions = [
            ...existing,
            { userId: currentUserId, userName, emoji, createdAt: new Date() },
          ];
        }

        return { ...msg, reactions: newReactions };
      })
    );

    setActiveReactionMsgId(null);

    try {
      const res = await fetch(buildApiUrl(`/api/messages/${activeConversation.id}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ messageId, emoji }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        fetchMessages(activeConversation.id, true);
        toast.error(resolveApiMessage(data.message, t("messages.errReactionUpdate"), t));
      }
    } catch (err) {
      console.error("Error toggling reaction:", err);
      fetchMessages(activeConversation.id, true);
    }
  };

  const handleGrantPermission = async (e) => {
    e.preventDefault();
    if (!selectedUserA || !selectedUserB) {
      toast.error(t("messages.errSelectBothUsers"));
      return;
    }

    if (selectedUserA === selectedUserB) {
      toast.error(t("messages.errSelectDiffUsers"));
      return;
    }

    setGrantingPerm(true);
    try {
      const res = await fetch(buildApiUrl("/api/messages/admin/permissions"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          userAId: selectedUserA,
          userBId: selectedUserB,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("messages.permGrantedToast"));
        setSelectedUserA("");
        setSelectedUserB("");
        fetchPermissionsData();
        fetchContacts();
      } else {
        toast.error(resolveApiMessage(data.message, t("messages.errGrantPerm"), t));
      }
    } catch (err) {
      console.error("Grant permission error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setGrantingPerm(false);
    }
  };

  const handleRevokePermission = async (permId) => {
    if (!confirm(t("messages.confirmRevokePerm"))) return;

    setRevokingId(permId);
    try {
      const res = await fetch(buildApiUrl(`/api/messages/admin/permissions/${permId}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(t("messages.permRevokedToast"));
        fetchPermissionsData();
        fetchContacts();
      } else {
        toast.error(resolveApiMessage(data.message, t("messages.errRevokePerm"), t));
      }
    } catch (err) {
      console.error("Revoke permission error:", err);
      toast.error(t("toasts.networkError"));
    } finally {
      setRevokingId(null);
    }
  };

  const filteredConversations = conversations.filter((c) => {
    const other = c.recipient || {};
    const matchesSearch =
      (other.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (other.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.lastMessage?.text || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole = roleFilter === "all" || other.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredContacts = useMemo(() => {
    const q = contactSearch.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q)
    );
  }, [contacts, contactSearch]);

  const formatShortTime = (dateVal) => {
    if (!dateVal) return "";
    try {
      return new Date(dateVal).toLocaleTimeString(locale, {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  return (
    <div className="h-[calc(100dvh-4.75rem)] sm:h-[calc(100dvh-5.5rem)] lg:h-[calc(100vh-6rem)] flex flex-col gap-2 sm:gap-3 pb-1 sm:pb-2 min-w-0">
      {/* Top Action Bar for Super Admin */}
      {currentUser?.role === "super_admin" && (
        <div className="bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#1E3A6D] rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 flex flex-col xs:flex-row sm:flex-row sm:items-center justify-between gap-2 shadow-2xs shrink-0">
          <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 min-w-0">
            <Shield className="w-4 h-4 text-[#0D47A1] dark:text-[#64B5F6] shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold text-[#0D47A1] dark:text-white truncate">
              {t("messages.superAdminPanelTitle")}
            </span>
            <span className="bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#90CAF9] dark:border-[#244785] shrink-0">
              {t("messages.approvedPairsBadge", { count: formatNumber(permissionsList.length) })}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setAdminModalOpen(true)}
            className="btn-primary py-1.5 px-3 text-[11px] sm:text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs shrink-0 w-full sm:w-auto"
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>{t("messages.managePermissionsBtn")}</span>
          </button>
        </div>
      )}

      {/* Split-Pane Main Container */}
      <div className="flex-1 min-h-0 bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#1E3A6D] rounded-xl sm:rounded-2xl shadow-soft overflow-hidden flex">
        {/* LEFT PANE: Conversation & Contacts List */}
        <div
          className={`w-full md:w-72 lg:w-80 xl:w-96 md:border-e border-[#90CAF9]/50 dark:border-[#1E3A6D] flex flex-col bg-white dark:bg-[#0F1F3D] shrink-0 min-h-0 ${
            mobileShowChat ? "hidden md:flex" : "flex"
          }`}
        >
          {/* Header & New Chat Button */}
          <div className="p-3 sm:p-3.5 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] flex items-center justify-between gap-2 bg-[#F8FAFD] dark:bg-[#13264A] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <MessageSquare className="w-4 h-4 text-[#0D47A1] dark:text-[#64B5F6] shrink-0" />
              <h2 className="text-xs sm:text-sm font-black text-[#0D47A1] dark:text-white truncate">
                {t("messages.inboxTitle")}
              </h2>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleToggleSoundMute}
                className={`p-1.5 rounded-lg border transition cursor-pointer ${
                  soundMuted
                    ? "bg-slate-100 dark:bg-[#0B1730] border-slate-200 dark:border-[#1E3A6D] text-slate-400 hover:text-slate-600 dark:hover:text-white"
                    : "bg-[#E3F2FD] dark:bg-[#162C54] border-[#90CAF9]/70 dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#90CAF9]/40"
                }`}
                title={soundMuted ? t("messages.unmuteSound") : t("messages.muteSound")}
                aria-label={soundMuted ? t("messages.unmuteSound") : t("messages.muteSound")}
              >
                {soundMuted ? <BellOff className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setNewChatModalOpen(true)}
                className="py-1.5 px-2.5 bg-[#0D47A1] hover:bg-[#2196F3] text-white rounded-lg transition shadow-xs cursor-pointer flex items-center gap-1 text-[11px] font-bold shrink-0"
                title={t("messages.newChatTitle")}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t("messages.newChat")}</span>
              </button>
            </div>
          </div>

          {/* Search Box */}
          <div className="p-2.5 border-b border-[#90CAF9]/30 dark:border-[#1E3A6D] shrink-0">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("messages.searchPlaceholder")}
                className="w-full ps-8 pe-3 py-2 sm:py-1.5 border border-[#90CAF9]/50 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 top-2.5" />
            </div>

            {/* Role Filter Pills */}
            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar pb-0.5">
              {[
                { id: "all", label: t("messages.filterAll") },
                { id: "teacher", label: t("messages.filterTeachers") },
                { id: "student", label: t("messages.filterStudents") },
                { id: "admin", label: t("messages.filterAdmins") },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRoleFilter(tab.id)}
                  className={`text-[10px] sm:text-[11px] font-bold px-2.5 py-1 sm:py-0.5 rounded-full transition cursor-pointer whitespace-nowrap ${
                    roleFilter === tab.id
                      ? "bg-[#0D47A1] text-white"
                      : "bg-[#E3F2FD]/50 dark:bg-[#13264A] text-slate-600 dark:text-slate-300 hover:text-[#0D47A1] dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Conversations Scrollable List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D] overscroll-contain">
            {loadingInitial ? (
              <div className="p-8 text-center space-y-2">
                <Loader2 className="w-5 h-5 text-[#0D47A1] dark:text-[#64B5F6] animate-spin mx-auto" />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t("messages.loadingConversations")}
                </p>
              </div>
            ) : filteredConversations.length > 0 ? (
              filteredConversations.map((conv) => {
                const other = conv.recipient || {};
                const isActive = activeConversation?.id === conv.id;
                const roleMeta = siteConfig.roleLabels?.[other.role] || {
                  badgeClass: "badge-success",
                };

                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectConversation(conv)}
                    className={`w-full p-3 text-start transition flex items-center gap-3 cursor-pointer active:bg-[#E3F2FD]/60 ${
                      isActive
                        ? "bg-[#E3F2FD]/70 dark:bg-[#162C54] border-s-4 border-[#2196F3]"
                        : "hover:bg-[#F8FAFD] dark:hover:bg-[#13264A]/60"
                    }`}
                  >
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      {other.image ? (
                        <img
                          src={other.image}
                          alt={other.name || t("messages.defaultUser")}
                          className="w-10 h-10 rounded-full object-cover border border-[#90CAF9] dark:border-[#244785]"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#E3F2FD] dark:bg-[#13264A] border border-[#90CAF9] dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] font-bold text-xs flex items-center justify-center">
                          {other.name ? other.name.charAt(0).toUpperCase() : "U"}
                        </div>
                      )}
                      {other.isOnline && (
                        <span
                          className="absolute bottom-0 end-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-[#0F1F3D] rounded-full shadow-xs"
                          title={t("messages.onlineTooltip")}
                        />
                      )}
                      {conv.unreadCount > 0 && (
                        <span className="absolute -top-1 -end-1 bg-red-600 text-white font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                          {formatNumber(conv.unreadCount)}
                        </span>
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <p className="text-xs font-bold text-[#0D47A1] dark:text-white truncate flex items-center gap-1.5 min-w-0">
                          <span className="truncate">{other.name || t("messages.defaultUser")}</span>
                          <CountryFlag
                            country={other.country}
                            countryCode={other.countryCode}
                            size="xs"
                          />
                        </p>
                        <span className="text-[9px] text-slate-400 whitespace-nowrap shrink-0">
                          {formatShortTime(conv.updatedAt)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        {conv.isRecipientTyping ? (
                          <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 truncate flex-1 min-w-0 animate-pulse">
                            {t("presence.typing")}
                          </p>
                        ) : (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate flex-1 min-w-0">
                            {conv.lastMessage?.text || t("messages.startChatHint")}
                          </p>
                        )}
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${roleMeta.badgeClass}`}
                        >
                          {getRoleLabel(other.role)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#244785] flex items-center justify-center mx-auto">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0D47A1] dark:text-white">
                    {t("messages.noConversations")}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                    {contacts.length === 0 && currentUser?.role !== "super_admin"
                      ? t("messages.noContactsWaitAdmin")
                      : t("messages.clickNewChatHint")}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Active Chat Window */}
        <div
          className={`flex-1 flex flex-col bg-[#FDFEFE] dark:bg-[#0B1730] min-w-0 min-h-0 ${
            !mobileShowChat ? "hidden md:flex" : "flex"
          }`}
        >
          {activeConversation ? (
            <>
              {/* Chat Window Top Header */}
              <div className="px-2.5 py-2.5 sm:p-3.5 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] bg-white dark:bg-[#0F1F3D] flex items-center justify-between gap-2 shadow-2xs shrink-0">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  {/* Mobile Back Button */}
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="p-2 sm:px-2.5 sm:py-1.5 bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] hover:bg-[#90CAF9]/40 rounded-xl text-xs font-bold md:hidden cursor-pointer flex items-center gap-1 border border-[#90CAF9]/50 dark:border-[#244785] shadow-2xs shrink-0"
                    title={t("messages.backToListTitle")}
                  >
                    <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                    <span className="hidden xs:inline">{t("messages.backToList")}</span>
                  </button>

                  {/* Recipient Avatar */}
                  <div className="relative shrink-0">
                    {activeConversation.recipient?.image ? (
                      <img
                        src={activeConversation.recipient.image}
                        alt={activeConversation.recipient.name || t("messages.defaultUser")}
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-[#90CAF9] dark:border-[#244785]"
                      />
                    ) : (
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#244785] font-bold text-xs flex items-center justify-center">
                        {activeConversation.recipient?.name
                          ? activeConversation.recipient.name.charAt(0).toUpperCase()
                          : "U"}
                      </div>
                    )}
                    {activeConversation.recipient?.isOnline && (
                      <span
                        className="absolute bottom-0 end-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-[#0F1F3D] rounded-full shadow-xs"
                        title={t("messages.onlineTooltip")}
                      />
                    )}
                  </div>

                  {/* Recipient Name, Role & Status */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                      <h3 className="text-xs sm:text-sm font-bold text-[#0D47A1] dark:text-white truncate max-w-[140px] sm:max-w-xs">
                        {activeConversation.recipient?.name || t("messages.defaultUser")}
                      </h3>
                      <CountryFlag
                        country={activeConversation.recipient?.country}
                        countryCode={activeConversation.recipient?.countryCode}
                        size="xs"
                      />
                      <span className="text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#244785] shrink-0">
                        {getRoleLabel(activeConversation.recipient?.role)}
                      </span>
                      {typingUsers.length > 0 ? (
                        <span className="text-[10px] font-bold text-[#2196F3] dark:text-sky-400 flex items-center gap-1 shrink-0 animate-pulse">
                          <span>{t("presence.typing")}</span>
                        </span>
                      ) : activeConversation.recipient?.isOnline ? (
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>{t("messages.online")}</span>
                        </span>
                      ) : (
                        <span className="hidden sm:inline text-[10px] text-slate-400 shrink-0">
                          {activeConversation.recipient?.lastActiveAt
                            ? t("messages.lastSeen", {
                                time: formatShortTime(activeConversation.recipient.lastActiveAt),
                              })
                            : t("messages.offline")}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 truncate" dir="ltr">
                      {activeConversation.recipient?.email}
                    </p>
                  </div>
                </div>

                {/* Header Right Actions */}
                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                  <div
                    className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E3F2FD]/60 dark:bg-[#13264A] border border-[#90CAF9]/40 dark:border-[#244785] text-[10px] text-[#0D47A1] dark:text-[#90CAF9] font-medium"
                    title={t("messages.autoDeleteTooltip")}
                  >
                    <Clock className="w-3 h-3 text-[#2196F3]" />
                    <span>{t("messages.autoDeleteNote")}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleSoundMute}
                    className={`p-2 rounded-lg transition cursor-pointer ${
                      soundMuted
                        ? "text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#13264A]"
                        : "text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD]/70 dark:bg-[#13264A] hover:bg-[#E3F2FD]"
                    }`}
                    title={soundMuted ? t("messages.unmuteSound") : t("messages.muteSound")}
                    aria-label={soundMuted ? t("messages.unmuteSound") : t("messages.muteSound")}
                  >
                    {soundMuted ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setClearHistoryModalOpen(true)}
                    className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition cursor-pointer"
                    title={t("messages.clearHistory")}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => fetchMessages(activeConversation.id)}
                    className="p-2 text-slate-400 hover:text-[#0D47A1] dark:hover:text-white hover:bg-[#E3F2FD]/50 dark:hover:bg-[#13264A] rounded-lg transition cursor-pointer"
                    title={t("common.refresh")}
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Messages Body */}
              <div
                ref={chatContainerRef}
                onScroll={handleChatScroll}
                className="flex-1 overflow-y-auto px-3 py-4 sm:p-4 space-y-3.5 bg-[#F8FAFD]/60 dark:bg-[#081226]/70 overscroll-contain"
              >
                {loadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="w-6 h-6 text-[#0D47A1] dark:text-[#64B5F6] animate-spin" />
                  </div>
                ) : messages.length > 0 ? (
                  messages.map((msg) => {
                    const msgId = msg.id || msg._id;
                    const isSelf = String(msg.senderId) === String(currentUser?.id);

                    const reactionsMap = (Array.isArray(msg.reactions) ? msg.reactions : []).reduce(
                      (acc, r) => {
                        acc[r.emoji] = acc[r.emoji] || [];
                        acc[r.emoji].push(r);
                        return acc;
                      },
                      {}
                    );

                    return (
                      <div
                        key={msgId}
                        className={`flex flex-col group relative ${
                          isSelf ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`relative max-w-[85%] sm:max-w-[75%] lg:max-w-[68%] ${
                            isSelf ? "text-end" : "text-start"
                          }`}
                        >
                          {/* Quick Reactions Bar */}
                          <div
                            className={`reaction-container absolute -top-9 ${
                              isSelf ? "end-0" : "start-0"
                            } z-20 flex items-center gap-0.5 bg-white dark:bg-[#0F1F3D] border border-[#90CAF9]/60 dark:border-[#244785] shadow-md rounded-full px-1.5 py-1 transition-all duration-150 ${
                              activeReactionMsgId === msgId
                                ? "opacity-100 scale-100 pointer-events-auto"
                                : "opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto"
                            }`}
                          >
                            {REACTION_EMOJIS.map((emoji) => {
                              const hasReacted =
                                Array.isArray(msg.reactions) &&
                                msg.reactions.some(
                                  (r) =>
                                    String(r.userId) === String(currentUser?.id) &&
                                    r.emoji === emoji
                                );
                              return (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleReaction(msgId, emoji);
                                  }}
                                  className={`w-7 h-7 sm:w-6 sm:h-6 flex items-center justify-center text-sm sm:text-xs hover:scale-125 transition-transform rounded-full cursor-pointer ${
                                    hasReacted
                                      ? "bg-[#E3F2FD] dark:bg-[#162C54] ring-1 ring-[#2196F3]"
                                      : "hover:bg-slate-100 dark:hover:bg-[#13264A]"
                                  }`}
                                  title={emoji}
                                >
                                  {emoji}
                                </button>
                              );
                            })}
                          </div>

                          {/* Message Bubble */}
                          <div
                            onClick={() => {
                              setActiveReactionMsgId((prev) => (prev === msgId ? null : msgId));
                            }}
                            className={`rounded-2xl px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs shadow-xs text-start cursor-pointer sm:cursor-default break-words ${
                              isSelf
                                ? "bg-[#0D47A1] text-white rounded-ee-xs"
                                : "bg-white dark:bg-[#13264A] text-slate-800 dark:text-slate-100 border border-[#90CAF9]/50 dark:border-[#244785] rounded-es-xs"
                            }`}
                          >
                            {msg.text && (
                              <p className="whitespace-pre-wrap leading-relaxed break-words">
                                {msg.text}
                              </p>
                            )}

                            {msg.attachment?.url && (
                              <div className="mt-2">
                                {msg.attachment.type === "image" ? (
                                  <a
                                    href={msg.attachment.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block rounded-lg overflow-hidden border border-white/30"
                                  >
                                    <img
                                      src={msg.attachment.url}
                                      alt={t("messages.attachedFile")}
                                      className="max-h-44 sm:max-h-52 w-full rounded-lg object-cover hover:opacity-95"
                                    />
                                  </a>
                                ) : (
                                  <a
                                    href={msg.attachment.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`flex items-center gap-2 p-2 rounded-lg text-[11px] font-bold ${
                                      isSelf
                                        ? "bg-white/10 text-white"
                                        : "bg-[#E3F2FD] dark:bg-[#0B1730] text-[#0D47A1] dark:text-[#90CAF9]"
                                    }`}
                                  >
                                    <Paperclip className="w-3.5 h-3.5 shrink-0" />
                                    <span className="truncate">
                                      {msg.attachment.fileName || t("messages.attachedFile")}
                                    </span>
                                  </a>
                                )}
                              </div>
                            )}

                            <div
                              className={`flex items-center gap-1 justify-end text-[9px] mt-1 ${
                                isSelf ? "text-blue-200" : "text-slate-400"
                              }`}
                            >
                              <span>{formatShortTime(msg.createdAt)}</span>
                              {isSelf && (
                                <span>
                                  {msg.isRead ? (
                                    <CheckCheck className="w-3 h-3 text-cyan-300" />
                                  ) : (
                                    <Check className="w-3 h-3 text-blue-300" />
                                  )}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Reaction Badges Below Bubble */}
                          {Object.keys(reactionsMap).length > 0 && (
                            <div
                              className={`flex flex-wrap gap-1 mt-1 ${
                                isSelf ? "justify-end" : "justify-start"
                              }`}
                            >
                              {Object.entries(reactionsMap).map(([emoji, reacts]) => {
                                const myReact = reacts.some(
                                  (r) => String(r.userId) === String(currentUser?.id)
                                );
                                const userNames = reacts
                                  .map((r) => r.userName || t("messages.defaultUser"))
                                  .join(", ");
                                return (
                                  <button
                                    key={emoji}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleReaction(msgId, emoji);
                                    }}
                                    title={`${userNames} (${reacts.length})`}
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition shadow-2xs cursor-pointer ${
                                      myReact
                                        ? "bg-[#E3F2FD] dark:bg-[#162C54] border-[#2196F3] text-[#0D47A1] dark:text-white"
                                        : "bg-white/95 dark:bg-[#0F1F3D] border-slate-200 dark:border-[#244785] text-slate-700 dark:text-slate-200 hover:bg-slate-50"
                                    }`}
                                  >
                                    <span>{emoji}</span>
                                    <span>{formatNumber(reacts.length)}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4 sm:p-6 space-y-2">
                    <Sparkles className="w-8 h-8 text-[#2196F3]" />
                    <p className="text-xs font-bold text-[#0D47A1] dark:text-white">
                      {t("messages.noPriorMessages")}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm">
                      {t("messages.noPriorMessagesDesc")}
                    </p>
                  </div>
                )}
                {typingUsers.length > 0 && (
                  <div className="flex items-center gap-2 justify-start pt-1">
                    <div className="inline-flex items-center gap-2 rounded-2xl rounded-es-xs bg-white dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] px-3.5 py-2 shadow-xs">
                      <span className="flex items-center gap-1" aria-hidden="true">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2196F3] animate-bounce [animation-delay:0ms]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2196F3] animate-bounce [animation-delay:150ms]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2196F3] animate-bounce [animation-delay:300ms]" />
                      </span>
                      <span className="text-[11px] font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                        {t("presence.userIsTyping", {
                          name:
                            typingUsers[0]?.name ||
                            activeConversation.recipient?.name ||
                            t("messages.defaultUser"),
                        })}
                      </span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Islamic Phrases */}
              <div className="px-3 sm:px-4 py-1.5 bg-white dark:bg-[#0F1F3D] border-t border-[#90CAF9]/30 dark:border-[#1E3A6D] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                <span className="text-[10px] text-slate-400 shrink-0">
                  {t("messages.quickPhrasesLabel")}
                </span>
                {quickPhrases.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => setInputText((prev) => (prev ? `${prev} ${phrase}` : phrase))}
                    className="text-[10px] font-semibold text-[#0D47A1] dark:text-[#90CAF9] bg-[#E3F2FD]/50 dark:bg-[#13264A] hover:bg-[#E3F2FD] dark:hover:bg-[#162C54] border border-[#90CAF9]/40 dark:border-[#244785] rounded-full px-2.5 py-1 sm:py-0.5 whitespace-nowrap transition cursor-pointer shrink-0"
                  >
                    {phrase}
                  </button>
                ))}
              </div>

              {/* Attachment Preview Box */}
              {attachment && (
                <div className="px-3 sm:px-4 py-2 bg-blue-50/70 dark:bg-[#13264A] border-t border-blue-200 dark:border-[#244785] flex items-center justify-between gap-2 text-xs text-[#0D47A1] dark:text-[#90CAF9] shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <Paperclip className="w-3.5 h-3.5 text-[#2196F3] shrink-0" />
                    <span className="font-bold truncate">{attachment.fileName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    aria-label={t("common.close")}
                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Message Input Area with Emoji Picker */}
              <div className="relative shrink-0">
                {showEmojiPicker && (
                  <div
                    ref={emojiPickerRef}
                    className="absolute bottom-full start-2 end-2 sm:start-3 sm:end-auto mb-2 sm:w-80 bg-white dark:bg-[#0F1F3D] rounded-2xl shadow-xl border border-[#90CAF9]/60 dark:border-[#244785] p-3 z-30 animate-in fade-in slide-in-from-bottom-2 duration-150"
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-[#1E3A6D]">
                      <span className="text-xs font-bold text-[#0D47A1] dark:text-white flex items-center gap-1.5">
                        <Smile className="w-3.5 h-3.5 text-[#2196F3]" />
                        <span>{t("messages.chooseEmoji")}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowEmojiPicker(false)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-md cursor-pointer"
                        title={t("common.close")}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-3 max-h-52 sm:max-h-56 overflow-y-auto pe-1">
                      {emojiCategories.map((cat) => (
                        <div key={cat.name}>
                          <p className="text-[10px] font-bold text-slate-400 mb-1.5">{cat.name}</p>
                          <div className="grid grid-cols-5 gap-1">
                            {cat.emojis.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => {
                                  setInputText((prev) => (prev ? `${prev} ${emoji}` : emoji));
                                }}
                                className="h-9 sm:h-8 flex items-center justify-center text-lg hover:bg-[#E3F2FD] dark:hover:bg-[#13264A] rounded-xl transition cursor-pointer hover:scale-110"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleSendMessage}
                  className="p-2 sm:p-3 bg-white dark:bg-[#0F1F3D] border-t border-[#90CAF9]/40 dark:border-[#1E3A6D] flex items-end gap-1.5 sm:gap-2"
                >
                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAttachment}
                      className="p-2 sm:p-2.5 text-slate-500 dark:text-slate-400 hover:text-[#0D47A1] dark:hover:text-white hover:bg-[#E3F2FD] dark:hover:bg-[#13264A] rounded-xl transition cursor-pointer"
                      title={t("messages.attachTooltip")}
                    >
                      {uploadingAttachment ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#2196F3]" />
                      ) : (
                        <Paperclip className="w-4 h-4" />
                      )}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleAttachmentUpload}
                      className="hidden"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowEmojiPicker((prev) => !prev)}
                    className={`p-2 sm:p-2.5 rounded-xl transition cursor-pointer shrink-0 ${
                      showEmojiPicker
                        ? "bg-[#E3F2FD] dark:bg-[#162C54] text-[#0D47A1] dark:text-[#90CAF9]"
                        : "text-slate-500 dark:text-slate-400 hover:text-[#0D47A1] dark:hover:text-white hover:bg-[#E3F2FD] dark:hover:bg-[#13264A]"
                    }`}
                    title={t("messages.emojiTooltip")}
                  >
                    <Smile className="w-4 h-4" />
                  </button>

                  <textarea
                    rows={1}
                    value={inputText}
                    onChange={(e) => {
                      setInputText(e.target.value);
                      notifyTypingActivity(e.target.value);
                    }}
                    onBlur={() => {
                      if (activeConversation?.id && isSelfTypingRef.current) {
                        sendTypingSignal(activeConversation.id, false);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder={t("messages.typeMessage")}
                    className="flex-1 min-w-0 max-h-28 p-2 sm:p-2.5 border border-[#90CAF9]/60 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3] resize-none"
                  />

                  <button
                    type="submit"
                    disabled={sending || (!inputText.trim() && !attachment)}
                    className="p-2 sm:p-2.5 bg-[#0D47A1] hover:bg-[#2196F3] disabled:opacity-40 text-white rounded-xl shadow-xs transition cursor-pointer shrink-0"
                    title={t("messages.sendTooltip")}
                  >
                    {sending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4 rtl:rotate-180" />
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            /* Empty State when no conversation is selected */
            <div className="h-full flex flex-col items-center justify-center p-6 sm:p-8 text-center space-y-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#244785] flex items-center justify-center shadow-xs">
                <MessageSquare className="w-7 h-7 sm:w-8 sm:h-8" />
              </div>
              <div className="max-w-md space-y-1.5">
                <h3 className="text-sm sm:text-base font-bold text-[#0D47A1] dark:text-white">
                  {t("messages.selectConversation")}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {t("messages.selectConversationDesc")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewChatModalOpen(true)}
                className="btn-primary py-2 px-5 text-xs flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>{t("messages.startNewConversation")}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: New Chat Contact Selector */}
      {newChatModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-t-2xl sm:rounded-2xl max-w-md w-full border border-[#90CAF9] dark:border-[#244785] shadow-2xl p-4 sm:p-5 space-y-4 animate-in fade-in duration-150 max-h-[88dvh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-3 shrink-0">
              <h3 className="text-xs sm:text-sm font-bold text-[#0D47A1] dark:text-white flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#2196F3] shrink-0" />
                <span>{t("messages.selectRecipientTitle")}</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setNewChatModalOpen(false);
                  setContactSearch("");
                }}
                aria-label={t("common.close")}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1.5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 shrink-0">
              <input
                type="text"
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
                placeholder={t("messages.contactSearchPlaceholder")}
                className="w-full px-3 py-2 border border-[#90CAF9]/50 dark:border-[#244785] rounded-xl bg-[#E3F2FD]/20 dark:bg-[#13264A] text-xs text-slate-800 dark:text-white focus:outline-hidden focus:border-[#2196F3]"
              />
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#90CAF9]/20 dark:divide-[#1E3A6D] overscroll-contain">
              {filteredContacts.length > 0 ? (
                filteredContacts.map((contact) => (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => handleStartConversationWithContact(contact.id)}
                    className="w-full p-2.5 text-start flex items-center gap-3 hover:bg-[#E3F2FD]/50 dark:hover:bg-[#13264A] rounded-xl transition cursor-pointer"
                  >
                    <div className="relative shrink-0">
                      {contact.image ? (
                        <img
                          src={contact.image}
                          alt={contact.name}
                          className="w-9 h-9 rounded-full object-cover border border-[#90CAF9] dark:border-[#244785]"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#E3F2FD] dark:bg-[#13264A] border border-[#90CAF9] dark:border-[#244785] text-[#0D47A1] dark:text-[#90CAF9] font-bold text-xs flex items-center justify-center">
                          {contact.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {contact.isOnline && (
                        <span
                          className="absolute bottom-0 end-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-[#0F1F3D] rounded-full shadow-xs"
                          title={t("messages.onlineTooltip")}
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#0D47A1] dark:text-white truncate flex items-center gap-1.5">
                        <span className="truncate">{contact.name}</span>
                        <CountryFlag
                          country={contact.country}
                          countryCode={contact.countryCode}
                          size="xs"
                        />
                      </p>
                      <p className="text-[10px] text-slate-400 truncate" dir="ltr">
                        {contact.email}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E3F2FD] dark:bg-[#13264A] text-[#0D47A1] dark:text-[#90CAF9] border border-[#90CAF9] dark:border-[#244785] shrink-0">
                      {getRoleLabel(contact.role)}
                    </span>
                  </button>
                ))
              ) : (
                <div className="p-6 text-center space-y-2">
                  <Lock className="w-6 h-6 text-amber-500 mx-auto" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {t("messages.noApprovedContactsTitle")}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t("messages.noApprovedContactsDesc")}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Super Admin Contact Permission Management */}
      {adminModalOpen && currentUser?.role === "super_admin" && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-t-2xl sm:rounded-2xl max-w-2xl w-full border border-[#90CAF9] dark:border-[#244785] shadow-2xl p-4 sm:p-6 space-y-4 sm:space-y-5 animate-in fade-in duration-150 max-h-[92dvh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 dark:border-[#1E3A6D] pb-3 shrink-0 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Shield className="w-5 h-5 text-[#0D47A1] dark:text-[#64B5F6] shrink-0" />
                <h3 className="text-sm sm:text-base font-black text-[#0D47A1] dark:text-white truncate">
                  {t("messages.permissionsModalTitle")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAdminModalOpen(false)}
                aria-label={t("common.close")}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1.5 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleGrantPermission}
              className="p-3 sm:p-4 rounded-xl bg-[#E3F2FD]/40 dark:bg-[#13264A] border border-[#90CAF9]/60 dark:border-[#244785] space-y-3 shrink-0"
            >
              <p className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9]">
                {t("messages.grantHeading")}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {t("messages.firstUserLabel")}
                  </label>
                  <select
                    required
                    value={selectedUserA}
                    onChange={(e) => setSelectedUserA(e.target.value)}
                    className="w-full p-2 border border-[#90CAF9]/60 dark:border-[#244785] rounded-lg text-xs bg-white dark:bg-[#0B1730] text-slate-800 dark:text-white"
                  >
                    <option value="">{t("messages.selectUserOption")}</option>
                    {allUsersList.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({getRoleLabel(u.role)} - {u.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {t("messages.secondUserLabel")}
                  </label>
                  <select
                    required
                    value={selectedUserB}
                    onChange={(e) => setSelectedUserB(e.target.value)}
                    className="w-full p-2 border border-[#90CAF9]/60 dark:border-[#244785] rounded-lg text-xs bg-white dark:bg-[#0B1730] text-slate-800 dark:text-white"
                  >
                    <option value="">{t("messages.selectUserOption")}</option>
                    {allUsersList.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({getRoleLabel(u.role)} - {u.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={grantingPerm}
                  className="btn-primary py-2 px-4 sm:px-5 text-xs flex items-center justify-center gap-1.5 cursor-pointer w-full sm:w-auto"
                >
                  {grantingPerm ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UserCheck className="w-3.5 h-3.5" />
                  )}
                  <span>{t("messages.grantBtn")}</span>
                </button>
              </div>
            </form>

            {/* Approved Permissions List */}
            <div className="flex-1 overflow-y-auto space-y-2 border border-[#90CAF9]/30 dark:border-[#1E3A6D] rounded-xl p-2.5 sm:p-3 overscroll-contain">
              <p className="text-xs font-bold text-[#0D47A1] dark:text-[#90CAF9] mb-2">
                {t("messages.approvedListHeading", {
                  count: formatNumber(permissionsList.length),
                })}
              </p>

              {permissionsList.length > 0 ? (
                permissionsList.map((perm) => (
                  <div
                    key={perm.id}
                    className="p-2.5 sm:p-3 rounded-xl border border-[#90CAF9]/40 dark:border-[#1E3A6D] bg-white dark:bg-[#13264A] flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 flex-wrap">
                      <div className="text-start min-w-0">
                        <p className="font-bold text-[#0D47A1] dark:text-white truncate">
                          {perm.userA.name}
                        </p>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {getRoleLabel(perm.userA.role)}
                        </span>
                      </div>
                      <span className="text-[#2196F3] font-black text-sm shrink-0">⇄</span>
                      <div className="text-start min-w-0">
                        <p className="font-bold text-[#0D47A1] dark:text-white truncate">
                          {perm.userB.name}
                        </p>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {getRoleLabel(perm.userB.role)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRevokePermission(perm.id)}
                      disabled={revokingId === perm.id}
                      className="p-2 text-red-500 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition cursor-pointer shrink-0"
                      title={t("messages.revokeTitle")}
                    >
                      {revokingId === perm.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  {t("messages.noPermissionsYet")}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Clear Chat History Confirmation Modal */}
      {clearHistoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0F1F3D] rounded-2xl max-w-sm w-full p-5 shadow-xl border border-[#90CAF9]/40 dark:border-[#244785] animate-in fade-in zoom-in-95 duration-150">
            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white text-center mb-1">
              {t("messages.clearModalTitle")}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-300 text-center mb-4 leading-relaxed">
              {t("messages.clearModalDesc")}
            </p>
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => setClearHistoryModalOpen(false)}
                disabled={clearingHistory}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#13264A] rounded-xl transition cursor-pointer flex-1"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                onClick={handleClearChatHistory}
                disabled={clearingHistory}
                className="px-3.5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition cursor-pointer flex-1 flex items-center justify-center gap-1.5 shadow-xs"
              >
                {clearingHistory ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{t("messages.clearing")}</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t("messages.confirmClearBtn")}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

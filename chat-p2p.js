// ==========================================
// 11. Peer-to-Peer (@username) Messaging & Owner-Exclusive Conversations Monitor
// ==========================================
const memberPrivateChatView = document.getElementById('memberPrivateChatView');
const ownerAdminDashboardView = document.getElementById('ownerAdminDashboardView');
const currentMyUsernameBadge = document.getElementById('currentMyUsernameBadge');
const startP2PChatForm = document.getElementById('startP2PChatForm');
const targetPeerUsernameInput = document.getElementById('targetPeerUsernameInput');
const p2pLookupFeedback = document.getElementById('p2pLookupFeedback');
const memberThreadsList = document.getElementById('memberThreadsList');
const memberMessagesBox = document.getElementById('memberMessagesBox');
const memberChatForm = document.getElementById('memberChatForm');
const memberMsgInput = document.getElementById('memberMsgInput');
const memberChatHeaderTitle = document.getElementById('memberChatHeaderTitle');
const memberChatHeaderSub = document.getElementById('memberChatHeaderSub');
const shareProgressToChatBtn = document.getElementById('shareProgressToChatBtn');

const ownerUsersTableBody = document.getElementById('ownerUsersTableBody');
const ownerThreadsSidebar = document.getElementById('ownerThreadsSidebar');
const ownerMessagesBox = document.getElementById('ownerMessagesBox');
const ownerSelectedMemberTitle = document.getElementById('ownerSelectedMemberTitle');
const ownerSelectedMemberSub = document.getElementById('ownerSelectedMemberSub');
const ownerReplyForm = document.getElementById('ownerReplyForm');
const ownerReplyInput = document.getElementById('ownerReplyInput');
const commPrivacyBannerText = document.getElementById('commPrivacyBannerText');

function getDisplayNameForUsername(uname, isAr) {
  const clean = normalizeUsername(uname);
  if (clean === 'owner') {
    return isAr ? 'إدارة الموقع (@owner)' : 'Site Team (@owner)';
  }
  const found = usersDatabase.find(u => normalizeUsername(u.username) === clean);
  return found ? `${found.name} (@${found.username})` : `@${clean}`;
}

function renderCommunicationSection() {
  const isAr = currentActiveLang === 'ar';
  const isOwner = Boolean(currentLoggedInUser && currentLoggedInUser.isOwner);

  if (memberPrivateChatView) {
    memberPrivateChatView.style.display = isOwner ? 'none' : 'block';
  }
  if (ownerAdminDashboardView) {
    ownerAdminDashboardView.style.display = isOwner ? 'block' : 'none';
  }

  if (commPrivacyBannerText) {
    commPrivacyBannerText.textContent = isOwner
      ? (isAr
          ? '👑 وضع مالك الموقع نشط: يمكنك رؤية قاعدة بيانات جميع الحسابات ومراقبة جميع المحادثات بين الأشخاص (@user1 ↔ @user2).'
          : '👑 Site Owner Mode Active: You can view all registered accounts and monitor all peer-to-peer conversations.')
      : (isAr
          ? '🔒 خصوصية الحساب: يمكنك مراسلة أي عضو مسجل عن طريق @username الخاص به بشكل مباشر دون ظهور قائمة الأعضاء للعامة.'
          : '🔒 Account Privacy: Connect with any registered member directly by typing their @username without exposing a public member list.');
  }

  updateDbStatusBanner();

  if (isOwner) {
    renderOwnerDashboard();
  } else {
    renderMemberP2PView();
  }
}

function renderMemberP2PView() {
  const isAr = currentActiveLang === 'ar';
  if (!currentLoggedInUser) return;

  const myUname = normalizeUsername(currentLoggedInUser.username);
  if (currentMyUsernameBadge) {
    currentMyUsernameBadge.textContent = `@${myUname}`;
  }

  const myThreads = Object.values(p2pConversationsDatabase).filter(
    t => Array.isArray(t.participants) && t.participants.includes(myUname)
  );

  if (!activeMemberThreadId || !p2pConversationsDatabase[activeMemberThreadId] || !p2pConversationsDatabase[activeMemberThreadId].participants.includes(myUname)) {
    const defaultOwnerThread = makeThreadId(myUname, 'owner');
    if (p2pConversationsDatabase[defaultOwnerThread]) {
      activeMemberThreadId = defaultOwnerThread;
    } else if (myThreads.length > 0) {
      activeMemberThreadId = myThreads[0].threadId;
    }
  }

  if (memberThreadsList) {
    if (myThreads.length === 0) {
      memberThreadsList.innerHTML = `<p style="font-size: 0.82rem; color: var(--text-muted);">${isAr ? 'لا توجد محادثات بعد. اكتب @username أعلاه لبدء محادثة.' : 'No chats yet. Enter a @username above to start.'}</p>`;
    } else {
      memberThreadsList.innerHTML = myThreads.map(t => {
        const peerUname = t.participants.find(p => p !== myUname) || myUname;
        const peerLabel = getDisplayNameForUsername(peerUname, isAr);
        const isActive = t.threadId === activeMemberThreadId;
        const msgCount = (t.messages || []).length;
        return `
          <button type="button" class="owner-user-card ${isActive ? 'active' : ''}" data-member-thread="${t.threadId}">
            <span class="u-name">${peerLabel}</span>
            <span class="u-sub">${isAr ? `عدد الرسائل: ${msgCount}` : `Messages: ${msgCount}`}</span>
          </button>
        `;
      }).join('');

      memberThreadsList.querySelectorAll('[data-member-thread]').forEach(btn => {
        btn.addEventListener('click', function () {
          activeMemberThreadId = btn.getAttribute('data-member-thread');
          renderMemberP2PView();
        });
      });
    }
  }

  if (!memberMessagesBox) return;
  const activeThread = p2pConversationsDatabase[activeMemberThreadId];
  if (!activeThread) {
    if (memberChatHeaderTitle) memberChatHeaderTitle.textContent = isAr ? 'اختر محادثة أو اكتب @username' : 'Select a chat or enter @username';
    memberMessagesBox.innerHTML = `<p style="text-align:center; color: var(--text-muted);">${isAr ? 'اكتب اليوزر نيم للشخص الثاني في الشريط العلوي لبدء المحادثة معه.' : 'Enter the recipient @username above to start chatting.'}</p>`;
    return;
  }

  const peerUname = activeThread.participants.find(p => p !== myUname) || myUname;
  const peerLabel = getDisplayNameForUsername(peerUname, isAr);
  if (memberChatHeaderTitle) {
    memberChatHeaderTitle.textContent = isAr ? `💬 محادثة مباشرة مع: ${peerLabel}` : `💬 Direct Chat with: ${peerLabel}`;
  }
  if (memberChatHeaderSub) {
    memberChatHeaderSub.textContent = isAr
      ? `محادثة مباشرة بين (@${myUname}) و (@${peerUname})`
      : `Direct conversation between (@${myUname}) & (@${peerUname})`;
  }

  const msgs = activeThread.messages || [];
  memberMessagesBox.innerHTML = msgs.map(m => {
    const isOwn = normalizeUsername(m.senderUsername) === myUname;
    const authorLabel = m.senderName || (isAr ? m.senderName_ar : m.senderName_en) || getDisplayNameForUsername(m.senderUsername, isAr);
    const bodyText = m.text || (isAr ? m.text_ar : m.text_en) || '';
    return `
      <div class="chat-msg-item ${isOwn ? 'own-msg' : ''}">
        <div class="chat-msg-meta">
          <span class="chat-msg-author">${authorLabel}</span>
          <span>•</span>
          <span>${m.time}</span>
        </div>
        <div class="chat-msg-text">${bodyText}</div>
      </div>
    `;
  }).join('');
  memberMessagesBox.scrollTop = memberMessagesBox.scrollHeight;
}

if (startP2PChatForm) {
  startP2PChatForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!currentLoggedInUser) {
      if (authGateOverlay) authGateOverlay.classList.remove('hidden');
      return;
    }
    const isAr = currentActiveLang === 'ar';
    const rawTarget = (targetPeerUsernameInput ? targetPeerUsernameInput.value : '').trim();
    const targetUname = normalizeUsername(rawTarget);
    const myUname = normalizeUsername(currentLoggedInUser.username);

    if (!targetUname) return;

    if (targetUname === myUname) {
      if (p2pLookupFeedback) {
        p2pLookupFeedback.style.display = 'block';
        p2pLookupFeedback.style.color = '#ef4444';
        p2pLookupFeedback.textContent = isAr ? '⚠️ هذا هو اليوزر نيم الخاص بك! أدخل يوزر نيم لشخص آخر مسجل في الموقع.' : '⚠️ That is your own @username! Enter another registered @username.';
      }
      return;
    }

    let targetUserObj = null;
    if (isCentralApiConnected) {
      try {
        const res = await apiFetchJson('/api/p2p/connect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ senderUsername: myUname, targetUsername: targetUname })
        });
        if (res && res.thread) {
          p2pConversationsDatabase[res.thread.threadId] = res.thread;
          targetUserObj = res.targetUser;
        }
      } catch (err) {
        targetUserObj = null;
      }
    } else {
      targetUserObj = targetUname === 'owner'
        ? { username: 'owner', name: isAr ? 'إدارة الموقع' : 'Site Team' }
        : usersDatabase.find(u => normalizeUsername(u.username) === targetUname);
    }

    if (!targetUserObj) {
      if (p2pLookupFeedback) {
        p2pLookupFeedback.style.display = 'block';
        p2pLookupFeedback.style.color = '#ef4444';
        p2pLookupFeedback.textContent = isAr
          ? `❌ لا يوجد حساب مسجل في قاعدة بيانات الموقع باليوزر نيم (@${targetUname})! تأكد من أن الشخص الآخر قام بإنشاء حسابه أولاً.`
          : `❌ No registered account found in the database with username (@${targetUname})! Make sure they registered an account first.`;
      }
      return;
    }

    const threadId = makeThreadId(myUname, targetUname);
    if (!p2pConversationsDatabase[threadId]) {
      p2pConversationsDatabase[threadId] = {
        threadId: threadId,
        participants: [myUname, targetUname],
        messages: []
      };
    }

    saveLocalFallbackDatabase();
    activeMemberThreadId = threadId;
    if (targetPeerUsernameInput) targetPeerUsernameInput.value = '';
    if (p2pLookupFeedback) {
      p2pLookupFeedback.style.display = 'block';
      p2pLookupFeedback.style.color = '#10b981';
      p2pLookupFeedback.textContent = isAr
        ? `✅ تم فتح قناة المحادثة المباشرة مع ${targetUserObj.name} (@${targetUname}) في قاعدة البيانات بنجاح!`
        : `✅ Direct conversation opened with ${targetUserObj.name} (@${targetUname}) in the database!`;
    }
    renderMemberP2PView();
  });
}

async function sendMessageToThread(threadId, senderUsername, senderName, text) {
  const msgObj = {
    senderUsername: senderUsername,
    senderName: senderName,
    text: text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  if (isCentralApiConnected) {
    try {
      await apiFetchJson('/api/p2p/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          threadId: threadId,
          senderUsername: senderUsername,
          senderName: senderName,
          text: text,
          time: msgObj.time
        })
      });
    } catch (e) {}
  }

  if (p2pConversationsDatabase[threadId]) {
    p2pConversationsDatabase[threadId].messages.push(msgObj);
    saveLocalFallbackDatabase();
  }
}

if (memberChatForm) {
  memberChatForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!currentLoggedInUser || !activeMemberThreadId) return;
    const text = (memberMsgInput ? memberMsgInput.value : '').trim();
    if (!text) return;

    if (memberMsgInput) memberMsgInput.value = '';
    await sendMessageToThread(
      activeMemberThreadId,
      normalizeUsername(currentLoggedInUser.username),
      `${currentLoggedInUser.name} (@${currentLoggedInUser.username})`,
      text
    );
    renderMemberP2PView();
  });
}

if (shareProgressToChatBtn) {
  shareProgressToChatBtn.addEventListener('click', async function () {
    if (!currentLoggedInUser || !activeMemberThreadId) return;
    const total = checklistCheckboxes.length || 11;
    let checkedCount = 0;
    checklistCheckboxes.forEach(cb => { if (cb.checked) checkedCount++; });
    const pct = Math.round((checkedCount / total) * 100);
    const isAr = currentActiveLang === 'ar';

    const shareText = isAr
      ? `📊 شاركت تقدمي في قوائم الحماية الرقمية: أتممت ${pct}% (${checkedCount} من ${total} مهام).`
      : `📊 Shared my Checklist Progress: Completed ${pct}% (${checkedCount}/${total} tasks).`;

    await sendMessageToThread(
      activeMemberThreadId,
      normalizeUsername(currentLoggedInUser.username),
      `${currentLoggedInUser.name} (@${currentLoggedInUser.username})`,
      shareText
    );
    renderMemberP2PView();
  });
}

function renderOwnerDashboard() {
  const isAr = currentActiveLang === 'ar';

  if (ownerUsersTableBody) {
    if (usersDatabase.length === 0) {
      ownerUsersTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-muted);">${isAr ? 'لا يوجد أعضاء مسجلون بعد في قاعدة البيانات.' : 'No registered members in the database yet.'}</td></tr>`;
    } else {
      ownerUsersTableBody.innerHTML = usersDatabase.map(u => `
        <tr>
          <td><strong style="color: var(--primary-color);">@${u.username}</strong></td>
          <td><strong>${u.name}</strong></td>
          <td>${u.phone || '-'}</td>
          <td>${u.email}</td>
          <td>${u.createdAt || '-'}</td>
        </tr>
      `).join('');
    }
  }

  const allThreads = Object.values(p2pConversationsDatabase);
  if (ownerThreadsSidebar) {
    if (allThreads.length === 0) {
      ownerThreadsSidebar.innerHTML = `<p style="font-size: 0.85rem; color: var(--text-muted); text-align: center;">${isAr ? 'لا توجد محادثات محفوظة بعد.' : 'No conversations saved yet.'}</p>`;
    } else {
      if (!selectedOwnerThreadId || !p2pConversationsDatabase[selectedOwnerThreadId]) {
        selectedOwnerThreadId = allThreads[0].threadId;
      }
      ownerThreadsSidebar.innerHTML = allThreads.map(t => {
        const p1 = getDisplayNameForUsername(t.participants[0], isAr);
        const p2 = getDisplayNameForUsername(t.participants[1], isAr);
        const msgCount = (t.messages || []).length;
        const isActive = t.threadId === selectedOwnerThreadId;
        return `
          <button type="button" class="owner-user-card ${isActive ? 'active' : ''}" data-owner-thread="${t.threadId}">
            <span class="u-name">💬 ${p1} ↔ ${p2}</span>
            <span class="u-sub">${isAr ? `عدد الرسائل في قاعدة البيانات: ${msgCount}` : `Saved messages: ${msgCount}`}</span>
          </button>
        `;
      }).join('');

      ownerThreadsSidebar.querySelectorAll('[data-owner-thread]').forEach(card => {
        card.addEventListener('click', function () {
          selectedOwnerThreadId = card.getAttribute('data-owner-thread');
          renderOwnerDashboard();
        });
      });
    }
  }

  if (ownerMessagesBox) {
    const targetThread = p2pConversationsDatabase[selectedOwnerThreadId];
    if (!targetThread) {
      if (ownerSelectedMemberTitle) ownerSelectedMemberTitle.textContent = isAr ? 'اختر محادثة من القائمة' : 'Select a conversation';
      if (ownerSelectedMemberSub) ownerSelectedMemberSub.textContent = '';
      ownerMessagesBox.innerHTML = `<p style="text-align:center; color: var(--text-muted);">${isAr ? 'اختر أي محادثة بين الأعضاء لعرض الرسائل أو التدخل بها كمالك الموقع.' : 'Select any conversation to inspect messages or reply as Site Owner.'}</p>`;
      return;
    }

    const p1 = getDisplayNameForUsername(targetThread.participants[0], isAr);
    const p2 = getDisplayNameForUsername(targetThread.participants[1], isAr);
    if (ownerSelectedMemberTitle) {
      ownerSelectedMemberTitle.textContent = `${p1} ↔ ${p2}`;
    }
    if (ownerSelectedMemberSub) {
      ownerSelectedMemberSub.textContent = isAr
        ? `مراقبة مالك الموقع الحصرية — معرف المحادثة: ${targetThread.threadId}`
        : `Owner Exclusive Conversation Monitor — Thread ID: ${targetThread.threadId}`;
    }

    const msgs = targetThread.messages || [];
    ownerMessagesBox.innerHTML = msgs.map(m => {
      const isOwnerMsg = normalizeUsername(m.senderUsername) === 'owner';
      const authorLabel = m.senderName || (isAr ? m.senderName_ar : m.senderName_en) || getDisplayNameForUsername(m.senderUsername, isAr);
      const bodyText = m.text || (isAr ? m.text_ar : m.text_en) || '';
      return `
        <div class="chat-msg-item ${isOwnerMsg ? 'own-msg' : ''}">
          <div class="chat-msg-meta">
            <span class="chat-msg-author">${authorLabel}</span>
            <span>•</span>
            <span>${m.time}</span>
          </div>
          <div class="chat-msg-text">${bodyText}</div>
        </div>
      `;
    }).join('');
    ownerMessagesBox.scrollTop = ownerMessagesBox.scrollHeight;
  }
}

if (ownerReplyForm) {
  ownerReplyForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!currentLoggedInUser || !currentLoggedInUser.isOwner || !selectedOwnerThreadId) return;
    const replyText = (ownerReplyInput ? ownerReplyInput.value : '').trim();
    if (!replyText) return;

    if (ownerReplyInput) ownerReplyInput.value = '';
    const isAr = currentActiveLang === 'ar';
    await sendMessageToThread(
      selectedOwnerThreadId,
      'owner',
      isAr ? 'إدارة الموقع (@owner) 👑' : 'Site Team (@owner) 👑',
      replyText
    );
    renderOwnerDashboard();
  });
}


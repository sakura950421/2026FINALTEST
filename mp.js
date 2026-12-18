// 步驟一：集中管理 Socket.IO 連線，避免遊戲邏輯與傳輸混在一起。
let socket = null; // 保存目前的連線物件。
export const MP = { // 匯出多人遊戲介面。
  connect(url) { // 建立連線，預設使用提供網頁的主機。
    if (typeof window.io !== 'function') return null; // 函式庫載入失敗時保留單人模式。
    socket = window.io(url, { reconnection: true }); // 啟用自動重新連線。
    return socket; // 回傳連線物件供遊戲使用。
  }, // 結束連線方法。
  on(event, handler) { socket?.on(event, handler); }, // 訂閱伺服器事件。
  move(data) { socket?.emit('move', data); }, // 傳送位置與造型。
  progress(data) { socket?.emit('progress', data); }, // 傳送答題進度。
  chat(text) { socket?.emit('chat', String(text)); }, // 傳送聊天文字。
  send(event, data, ack) { socket?.emit(event, data, ack); }, // 傳送其他事件。
  onMessage(handler) { socket?.on('chat', handler); } // 接收聊天訊息。
}; // 結束多人模組。

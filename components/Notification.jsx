'use client';
export default function Notification({ notif }) {
  if (!notif) return null;
  return (
    <div className={`notif${notif.type === 'err' ? ' err' : ''}`}>
      {notif.msg}
    </div>
  );
}

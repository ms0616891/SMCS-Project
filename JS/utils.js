// utils.js
// دوال مساعدة عامة

/**
 * maskNationalID(id)
 * يعرض أول 3 أرقام وآخر 4 أرقام ويملأ الباقي بنجوم
 */
function maskNationalID(id) {
  if (!id) return '';
  const len = id.length;
  if (len <= 7) return id;
  const start = id.slice(0, 3);
  const end = id.slice(len - 4);
  const middle = '*'.repeat(Math.max(0, len - 7));
  return `${start}${middle}${end}`;
}

/**
 * getHeartClass(valueText)
 * قيمة '90%' أو '85%' -> يرجع اسم الكلاس المناسب
 */
function getHeartClass(valueText) {
  if (!valueText) return 'heart-normal';
  // إزالة أي رموز غير رقمية ثم تحويل لرقم
  const num = parseInt(String(valueText).replace(/[^0-9]/g, ''), 10);
  if (Number.isNaN(num)) return 'heart-normal';
  if (num < 80) return 'heart-warning';
  if (num < 90) return 'heart-caution';
  return 'heart-normal';
}

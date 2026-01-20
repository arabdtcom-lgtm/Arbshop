// ... (بعد تعريف app و express)

// 1. تحديد مكان ملفات الـ Build
const distPath = path.join(__dirname, '../dist'); // أو حسب مسارك الصحيح

// 2. جعل Node.js يقرأ الملفات الثابتة (CSS/JS)
app.use(express.static(distPath));

// ... (أكواد الـ API الخاصة بك) ...

// 3. الكود الأهم: توجيه أي رابط غير معروف إلى React (لحل مشكلة الشاشة السوداء عند التحديث)
app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
});

const PORT = process.env.PORT || 30000;
app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
});

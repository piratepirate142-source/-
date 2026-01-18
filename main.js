const promptInput = document.getElementById('promptInput');
const modelSelect = document.getElementById('modelSelect');
const countInput = document.getElementById('countInput');
const generateBtn = document.getElementById('generateBtn');
const imageGrid = document.getElementById('imageGrid');
const statusMsg = document.getElementById('statusMsg');

generateBtn.addEventListener('click', generateImages);

function generateImages() {
  const prompt = promptInput.value.trim();
  const model = modelSelect.value;
  let count = parseInt(countInput.value);

  // التحقق من المدخلات
  if (!prompt) {
    alert("الرجاء كتابة وصف للصورة");
    return;
  }
  // تقييد العدد بين 1 و 8
  if (count < 1) count = 1;
  if (count > 8) count = 8;
  countInput.value = count;

  // تهيئة الواجهة
  imageGrid.innerHTML = '';
  statusMsg.classList.remove('hidden');
  statusMsg.textContent = `جاري طلب ${count} صور باستخدام موديل ${model}...`;
  generateBtn.disabled = true;
  generateBtn.classList.add('opacity-50');

  // توليد الطلبات
  // ملاحظة: نستخدم Pollinations لأنه المصدر المجاني المفتوح الوحيد الموثوق حالياً
  const basePrompt = encodeURIComponent(prompt);
  
  // إنشاء مصفوفة من الوعود (Promises) لتحميل الصور
  const imagePromises = [];

  for (let i = 0; i < count; i++) {
    // رقم عشوائي لضمان اختلاف الصور
    const seed = Math.floor(Math.random() * 999999);
    
    // بناء الرابط حسب الموديل المختار
    let finalUrl = `https://image.pollinations.ai/prompt/${basePrompt}?width=1024&height=1024&seed=${seed}&nologo=true`;
    
    if (model === 'flux') {
      finalUrl += '&model=flux';
    } else if (model === 'turbo') {
      finalUrl += '&model=turbo'; 
    } else {
      // للموديلات الأخرى، نقوم بدمج اسم النمط مع النص لأن الموقع يدعم ذلك بشكل أفضل
      finalUrl = `https://image.pollinations.ai/prompt/${basePrompt}%20${model}%20style?width=1024&height=1024&seed=${seed}&nologo=true`;
    }

    createImageCard(finalUrl, seed, i);
  }

  // إعادة تفعيل الزر بعد فترة قصيرة
  setTimeout(() => {
    statusMsg.classList.add('hidden');
    generateBtn.disabled = false;
    generateBtn.classList.remove('opacity-50');
  }, 2000);
}

function createImageCard(url, seed, index) {
  const card = document.createElement('div');
  card.className = 'image-card relative bg-white rounded-lg shadow overflow-hidden aspect-square border border-gray-200 group';
  
  // نضيف تأخيراً بسيطاً في الرسوم المتحركة
  card.style.animationDelay = `${index * 100}ms`;

  card.innerHTML = `
    <img src="${url}" 
         alt="Loading..." 
         class="w-full h-full object-cover transition duration-700 hover:scale-110"
         onload="this.parentElement.classList.add('loaded')"
         onerror="this.src='https://placehold.co/600x600?text=Failed'; this.style.opacity=0.5;"
    >
    <div class="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-2 translate-y-full group-hover:translate-y-0 transition-transform">
      Seed: ${seed}
      <a href="${url}" target="_blank" class="float-left text-blue-300 hover:text-white font-bold ml-2">HD ⬇</a>
    </div>
    <div class="absolute inset-0 flex items-center justify-center pointer-events-none bg-gray-100 -z-10">
      <span class="animate-pulse text-gray-400">⏳</span>
    </div>
  `;

  imageGrid.appendChild(card);
}

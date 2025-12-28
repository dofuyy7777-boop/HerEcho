"use client";



import { useState, useEffect, useRef } from "react";

import { createPortal } from "react-dom";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {

Sparkles,

Heart,

ChevronLeft,

ChevronRight,

MoreVertical,

Trash2,

Download,

} from "lucide-react";



// --- 1. 导入数据 ---

import moodData from '../../moodData.json';



// 根据情绪类型获取对应图片的函数

const getImagesForMoodType = (moodType) => {

const typeMapping = {

'开心': 'happy',

'难过': 'sad',

'平常': 'fallback'

};


const category = typeMapping[moodType];

if (!category) return [];


const matchedEntries = moodData.filter(entry => entry.category === category);

const images = [];


matchedEntries.forEach(entry => {

entry.content.forEach(item => {

images.push(item.img);

});

});


return images;

};



// --- 2. 情绪匹配逻辑 ---

const matchEmotion = (userInput, recentImagesRef) => {

if (!userInput) return { img: "" };


const matchedCategory = moodData.find((entry) =>

entry.keywords.some((keyword) => userInput.includes(keyword))

);



if (matchedCategory) {

const categoryName = matchedCategory.category;

const pool = matchedCategory.content;

const recentImgs = recentImagesRef.current.get(categoryName) || [];


const availableItems = pool.filter(item => !recentImgs.includes(item.img));

let selected;



if (availableItems.length === 0) {

const lastUsedImg = recentImgs[recentImgs.length - 1];

recentImagesRef.current.set(categoryName, []);

const resetPool = pool.length > 1 ? pool.filter(item => item.img !== lastUsedImg) : pool;

selected = resetPool[Math.floor(Math.random() * resetPool.length)];

} else {

selected = availableItems[Math.floor(Math.random() * availableItems.length)];

}


const updatedRecent = [...(recentImagesRef.current.get(categoryName) || []), selected.img];

if (updatedRecent.length > 3) updatedRecent.shift();

recentImagesRef.current.set(categoryName, updatedRecent);


return selected;

}



const allItems = moodData.flatMap((entry) => entry.content);

return allItems.length > 0 ? allItems[Math.floor(Math.random() * allItems.length)] : { img: "" };

};



// --- 3. 本周心情配方相关子组件 (已删除红框内容) ---

const WeeklyMoodChart = ({ moods, onHover, hoveredMoodType }) => {

const [activeIndex, setActiveIndex] = useState(null);


const mockMoodTypes = {

'开心': { count: 4, color: '#F4C2C2', moods: [] },

'难过': { count: 2, color: '#B8D4C2', moods: [] },

'平常': { count: 3, color: '#F0D49C', moods: [] }

};



const moodTypes = mockMoodTypes;

const total = Object.values(moodTypes).reduce((sum, t) => sum + t.count, 0);


if (total === 0) return <div className="text-white/60 text-sm">本周暂无记录</div>;



let currentAngle = 0;


const calculateSectorTransform = (startAngle, angle, index) => {

if (activeIndex !== index) return 'translate(0px, 0px) scale(1)';

const centerAngle = startAngle + angle / 2;

const radians = (centerAngle * Math.PI) / 180;

const offsetX = 12 * Math.cos(radians);

const offsetY = 12 * Math.sin(radians);

return `translate(${offsetX}px, ${offsetY}px) scale(1.05)`;

};


return (

<div className="flex flex-col items-center">

<div

className="relative w-48 h-48"

onMouseLeave={() => onHover?.(null)}

>

<svg

width="192"

height="192"

className="transform -rotate-90 overflow-visible"

onClick={() => setActiveIndex(null)}

>

<defs>

<filter id="glow" x="-50%" y="-50%" width="200%" height="200%">

<feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="rgba(255,255,255,0.5)" />

</filter>

</defs>

{Object.entries(moodTypes).map(([type, data], i) => {

const angle = (data.count / total) * 360;

const startAngle = currentAngle;

currentAngle += angle;

const x1 = 96 + 80 * Math.cos((startAngle * Math.PI) / 180);

const y1 = 96 + 80 * Math.sin((startAngle * Math.PI) / 180);

const x2 = 96 + 80 * Math.cos(((startAngle + angle) * Math.PI) / 180);

const y2 = 96 + 80 * Math.sin(((startAngle + angle) * Math.PI) / 180);


const isActive = activeIndex === i;


return (

<path

key={i}

d={`M 96 96 L ${x1} ${y1} A 80 80 0 ${angle > 180 ? 1 : 0} 1 ${x2} ${y2} Z`}

fill={data.color}

fillOpacity={isActive ? "1" : "0.8"}

stroke="white"

strokeWidth={isActive ? "3" : "2"}

filter="url(#glow)"

className="cursor-pointer transition-all duration-300"

style={{

transform: calculateSectorTransform(startAngle, angle, i),

transformOrigin: '96px 96px',

transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'

}}

onMouseEnter={() => onHover?.({ type, percentage: ((data.count/total)*100).toFixed(1), moods: data.moods })}

onClick={(e) => {

e.stopPropagation();

setActiveIndex(activeIndex === i ? null : i);

}}

/>

);

})}

<circle cx="96" cy="96" r="25" fill="white" fillOpacity="0.9" filter="url(#glow)" className="pointer-events-none" />

</svg>

</div>

{/* 已删除原本此处的 hoveredImages 图片显示区域 */}

</div>

);

};



// --- 4. 主页面组件 (保持不变) ---

export default function HerEchoPage() {

const [moodInput, setMoodInput] = useState("");

const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

const [selectedMoodId, setSelectedMoodId] = useState(null);

const [rotation, setRotation] = useState(0);

const [flippedCards, setFlippedCards] = useState(new Set());

const [autoRotation, setAutoRotation] = useState(0);


const [weeklyPanelExpanded, setWeeklyPanelExpanded] = useState(false);

const [hoveredMoodType, setHoveredMoodType] = useState(null);

const [showReportModal, setShowReportModal] = useState(false);


const [typewriterText, setTypewriterText] = useState('');

const [isTyping, setIsTyping] = useState(false);

const [showAnalysisTerminal, setShowAnalysisTerminal] = useState(false);


const [openMenuId, setOpenMenuId] = useState(null);

const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });

const [toast, setToast] = useState({ show: false, message: '', type: 'success' });


const targetRotationRef = useRef(0);

const lastInteractionTimeRef = useRef(0);

const mouseStateRef = useRef({ x: 0, prevX: 0, velocity: 0 });

const recentImagesRef = useRef(new Map());

const carouselRef = useRef(null);

const queryClient = useQueryClient();



const { data: moodsData } = useQuery({

queryKey: ["moods"],

queryFn: async () => {

const r = await fetch("/api/moods");

return r.json();

},

});

const moods = moodsData?.moods || [];



useEffect(() => {

let animationId;

const autoRotate = () => {

const now = Date.now();

const timeSinceLastInteraction = now - lastInteractionTimeRef.current;

if (timeSinceLastInteraction > 3000 && !weeklyPanelExpanded) {

setAutoRotation(prev => prev + 0.02);

}

animationId = requestAnimationFrame(autoRotate);

};

animationId = requestAnimationFrame(autoRotate);

return () => cancelAnimationFrame(animationId);

}, [weeklyPanelExpanded]);



useEffect(() => {

let animationId;

const animate = () => {

if (!weeklyPanelExpanded) {

setRotation(prev => prev + (targetRotationRef.current - prev) * 0.04);

}

animationId = requestAnimationFrame(animate);

};

animationId = requestAnimationFrame(animate);

return () => cancelAnimationFrame(animationId);

}, [weeklyPanelExpanded]);



const handleCarouselMouseMove = (e) => {

lastInteractionTimeRef.current = Date.now();

if (weeklyPanelExpanded) return;

const rect = e.currentTarget.getBoundingClientRect();

const x = e.clientX - rect.left;

const width = rect.width;

if (x < width * 0.25) {

targetRotationRef.current -= 5;

} else if (x > width * 0.75) {

targetRotationRef.current += 5;

} else {

const mousePercentage = x / width;

targetRotationRef.current = (mousePercentage * 1080) - 540;

}

};



const handleCarouselMouseLeave = () => {

mouseStateRef.current.velocity = 0;

};



useEffect(() => {

if (!showReportModal) {

setTypewriterText('');

setIsTyping(false);

setShowAnalysisTerminal(false);

return;

}



let typeInterval;

const showTerminalTimer = setTimeout(() => {

setShowAnalysisTerminal(true);

const startTypingTimer = setTimeout(() => {

const fullText = "本周情绪丰富多彩，开心时光占主导，偶有低落但整体向上。通过数据分析，您的情绪波动呈现健康的多样性，建议继续保持积极的生活态度。";

setIsTyping(true);

let currentIndex = 0;

typeInterval = setInterval(() => {

if (currentIndex < fullText.length) {

setTypewriterText(fullText.slice(0, currentIndex + 1));

currentIndex++;

} else {

setIsTyping(false);

clearInterval(typeInterval);

}

}, 80);

}, 300);

return () => {

clearTimeout(startTypingTimer);

if (typeInterval) clearInterval(typeInterval);

};

}, 500);

return () => clearTimeout(showTerminalTimer);

}, [showReportModal]);



const createMoodMutation = useMutation({

mutationFn: async (payload) => {

const r = await fetch("/api/moods", {

method: "POST",

headers: { "Content-Type": "application/json" },

body: JSON.stringify(payload),

});

return r.json();

},

onSuccess: (d) => {

queryClient.invalidateQueries(["moods"]);

setSelectedMoodId(d.mood.id);

}

});



const starMoodMutation = useMutation({

mutationFn: async ({ id, is_starred }) => {

const r = await fetch(`/api/moods/${id}`, {

method: "PATCH",

headers: { "Content-Type": "application/json" },

body: JSON.stringify({ is_starred }),

});

return r.json();

},

onSuccess: (data, variables) => {

queryClient.invalidateQueries(["moods"]);

setOpenMenuId(null);

showToast(variables.is_starred ? "收藏成功" : "已取消收藏");

}

});



const deleteMoodMutation = useMutation({

mutationFn: async (id) => {

const r = await fetch(`/api/moods/${id}`, { method: "DELETE" });

return r.json();

},

onSuccess: () => {

queryClient.invalidateQueries(["moods"]);

setOpenMenuId(null);

}

});



const showToast = (message, type = 'success') => {

setToast({ show: true, message, type });

setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);

};



const toggleMenu = (moodId, buttonElement) => {

if (openMenuId === moodId) {

setOpenMenuId(null);

} else {

const rect = buttonElement.getBoundingClientRect();

setMenuPosition({ x: rect.right - 140, y: rect.bottom + 4 });

setOpenMenuId(moodId);

}

};



const Toast = ({ show, message, type }) => {

if (!show) return null;

return createPortal(

<div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-[10000]">

<div className={`px-6 py-3 rounded-full backdrop-blur-xl border shadow-lg ${type === 'success' ? 'bg-green-100/80 border-green-200/50 text-green-800' : 'bg-red-100/80 border-red-200/50 text-red-800'}`}>

<div className="flex items-center gap-2">

<div className={`w-2 h-2 rounded-full ${type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}></div>

<span className="text-sm font-medium">{message}</span>

</div>

</div>

</div>,

document.body

);

};



const PortalMenu = ({ mood, position }) => {

if (typeof window === 'undefined' || !mood) return null;

return createPortal(

<div onClick={(e) => e.stopPropagation()} className="fixed bg-white/80 backdrop-blur-xl border border-white/40 rounded-xl shadow-lg py-2 min-w-[140px] z-[9999]" style={{ left: `${position.x}px`, top: `${position.y}px` }}>

<button onClick={() => starMoodMutation.mutate({ id: mood.id, is_starred: !mood.is_starred })} className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-white/50 flex items-center gap-2">

<Sparkles size={14} className={mood.is_starred ? "text-amber-500" : "text-gray-400"} />

{mood.is_starred ? "取消收藏" : "收藏"}

</button>

<button onClick={() => { showToast("已保存至文件夹"); setOpenMenuId(null); }} className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-white/50 flex items-center gap-2">

<Download size={14} className="text-blue-500" />

保存为卡片

</button>

<button onClick={() => { if(confirm("确定删除吗？")) deleteMoodMutation.mutate(mood.id); }} className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50/50 flex items-center gap-2">

<Trash2 size={14} className="text-red-500" />

删除记录

</button>

</div>,

document.body

);

};



useEffect(() => {

const close = () => { setOpenMenuId(null); setWeeklyPanelExpanded(false); };

document.addEventListener('click', close);

return () => document.removeEventListener('click', close);

}, []);



const handleSendMood = async () => {

if (!moodInput.trim()) return;

const matched = matchEmotion(moodInput, recentImagesRef);

await createMoodMutation.mutateAsync({ text: moodInput, image_url: matched.img });

setMoodInput("");

};



return (

<div className="min-h-screen bg-gradient-to-br from-[#f5e6d3] via-[#f4d03f] to-[#fdeaa7] overflow-hidden relative font-inter">

{/* 侧边栏 */}

<div className={`fixed left-5 top-1/2 -translate-y-1/2 z-30 transition-all duration-500 ${sidebarCollapsed ? "w-16" : "w-80"}`} style={{ height: "700px" }}>

<div className="h-full bg-white/70 backdrop-blur-3xl border border-white/30 rounded-[32px] p-6 flex flex-col shadow-2xl overflow-hidden">

<div className="flex items-center justify-between mb-8">

{!sidebarCollapsed && <h1 className="text-amber-950/30 font-light text-lg tracking-widest">HerEcho <span className="font-serif text-base mx-1">她声回响</span></h1>}

<button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="w-10 h-10 rounded-full bg-white/20 border border-white/40 flex items-center justify-center text-gray-600"><ChevronRight size={18} /></button>

</div>

{!sidebarCollapsed && (

<>

<div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">

{moods.slice(0, 7).map((m) => (

<div key={m.id} className="relative bg-white/40 hover:bg-white/50 p-4 rounded-2xl border border-white/30 shadow-sm transition-all group cursor-pointer" onClick={() => setSelectedMoodId(m.id)}>

<span className="text-[9px] text-gray-500/60 block mb-2">{new Date(m.created_at).toLocaleTimeString("zh-CN", {hour:'2-digit', minute:'2-digit'})}</span>

<p className="text-gray-800 text-sm leading-relaxed line-clamp-2 font-medium">{m.text}</p>

<button onClick={(e) => { e.stopPropagation(); toggleMenu(m.id, e.currentTarget); }} className="absolute top-3 right-3 w-6 h-6 rounded-full opacity-0 group-hover:opacity-100 bg-white/20 hover:bg-white/40 flex items-center justify-center transition-all"><MoreVertical size={12}/></button>

</div>

))}

</div>

<div className="mt-6 flex gap-2">

<textarea value={moodInput} onChange={(e) => setMoodInput(e.target.value)} placeholder="记录此刻..." className="flex-1 bg-white/20 rounded-2xl px-4 py-3 text-sm h-12 resize-none focus:outline-none ring-amber-400/50" />

<button onClick={handleSendMood} className="bg-gradient-to-r from-amber-400 to-amber-500 text-white px-6 rounded-2xl shadow-lg">发送</button>

</div>

</>

)}

</div>

</div>



<div className={`fixed left-[360px] right-12 top-12 z-20 flex flex-col items-center transition-all duration-700 ${showReportModal ? 'opacity-0' : 'opacity-100'}`}>

<h1 className="text-amber-950/25 text-3xl font-light">HerEcho <span className="mx-3 text-amber-800/20">·</span> <span className="font-serif text-2xl">她声回响</span></h1>

<div className="mt-4 w-32 h-px bg-gradient-to-r from-transparent via-amber-800/15 to-transparent shadow-sm"></div>

</div>



<button onClick={() => setShowReportModal(true)} className="fixed top-8 right-8 z-30 bg-amber-400/90 text-white px-6 py-3 rounded-full shadow-lg hover:scale-105 transition-all">一键生成七日心情报告吧！</button>



<div className="fixed left-[360px] right-12 top-0 bottom-0 z-10 flex items-center justify-center perspective-[2000px]" onMouseMove={handleCarouselMouseMove} onMouseLeave={handleCarouselMouseLeave}>

<div ref={carouselRef} className="relative w-full h-full preserve-3d transition-transform duration-700" style={{ transform: `rotateY(${rotation + autoRotation}deg)` }}>

{moods.slice(0, 7).map((m, i, arr) => {

const matched = matchEmotion(m.text, recentImagesRef);

const displayImg = m.image_url || matched.img;

const angle = (360 / Math.max(1, arr.length)) * i;

const radius = Math.max(450, arr.length * 70);

return (

<div key={m.id} className={`absolute w-[320px] h-[560px] left-1/2 top-1/2 -ml-[160px] -mt-[280px] preserve-3d cursor-pointer transition-all duration-700 ${selectedMoodId === m.id ? "z-20 scale-105" : "opacity-85 blur-[1.5px] scale-95"}`}

style={{ transform: `rotateY(${angle}deg) translateZ(${radius}px)`, filter: `drop-shadow(0 0 ${selectedMoodId === m.id ? 30 : 25}px rgba(251,191,36,0.2))` }}>

<div className={`relative w-full h-full preserve-3d transition-transform duration-700 ${flippedCards.has(m.id) ? "[transform:rotateY(180deg)]" : ""}`} onClick={() => selectedMoodId === m.id ? setFlippedCards(p => {const n = new Set(p); n.has(m.id)?n.delete(m.id):n.add(m.id); return n;}) : setSelectedMoodId(m.id)}>

<div className="absolute w-full h-full backface-hidden rounded-[40px] overflow-hidden border border-white/30 shadow-lg">

<img src={displayImg} className="w-full h-full object-cover" draggable={false} />

<div className="absolute bottom-6 right-6 flex flex-col gap-4">

<button className="w-12 h-12 rounded-full bg-amber-50/40 backdrop-blur-md flex items-center justify-center border border-amber-200/50"><Sparkles size={20} className={m.is_starred ? "text-amber-600" : "text-amber-400"}/></button>

<button className="w-12 h-12 rounded-full bg-amber-50/40 backdrop-blur-md flex items-center justify-center border border-amber-200/50"><Heart size={20} className="text-rose-400 fill-rose-400"/></button>

</div>

</div>

<div className="absolute w-full h-full backface-hidden [transform:rotateY(180deg)] rounded-[40px] overflow-hidden border border-amber-200/50 shadow-lg">

<div className="absolute inset-0 bg-white/70 backdrop-blur-3xl" />

<div className="relative z-10 flex flex-col items-center justify-center h-full p-10 text-center">

<div className="w-12 h-0.5 bg-amber-400/70 mb-6" />

<p className="text-gray-700/80 text-lg font-serif font-medium leading-relaxed tracking-wider">{m.text}</p>

<div className="w-12 h-0.5 bg-amber-400/70 mt-6" />

</div>

</div>

</div>

</div>

);

})}

</div>

</div>



{showReportModal && createPortal(

<div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998] flex items-center justify-center p-8">

<div className="bg-white/80 backdrop-blur-3xl border border-white/40 rounded-3xl shadow-2xl max-w-5xl w-full max-h-[80vh] overflow-hidden">

<div className="flex items-center justify-between p-6 border-b border-white/30">

<h2 className="text-gray-700/90 font-medium tracking-widest text-lg">AI 智能诊断报告</h2>

<button onClick={() => setShowReportModal(false)} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center">×</button>

</div>


<div className="flex flex-col md:flex-row h-[60vh]">

<div className="flex-none md:w-[45%] p-8 flex flex-col items-center justify-center">

<WeeklyMoodChart moods={moods} onHover={setHoveredMoodType} hoveredMoodType={hoveredMoodType} />

{hoveredMoodType && (

<div className="mt-6 text-center animate-in fade-in slide-in-from-bottom-2">

<div className="inline-flex items-center gap-3 bg-white/20 rounded-full px-6 py-3 border border-white/30">

<span className="text-gray-700 font-serif font-bold text-lg">{hoveredMoodType.type}</span>

<div className="w-px h-4 bg-gray-400/40"></div>

<span className="text-gray-600/80 text-sm">{hoveredMoodType.percentage}%</span>

</div>

</div>

)}

</div>


<div className="flex-1 md:w-[55%] p-8 border-l border-white/20">

<div className={`h-full bg-black/5 rounded-2xl border border-amber-200/30 p-6 relative overflow-hidden transition-all duration-700 ${showAnalysisTerminal ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>

<div className="relative z-10 h-full flex flex-col">

<div className="flex items-center gap-3 mb-6">

<div className="w-3 h-3 bg-amber-400 rounded-full animate-pulse"></div>

<h3 className="text-gray-700/90 font-serif font-medium text-xl tracking-wider">AI 情绪回响报告</h3>

</div>

<div className="flex-1 flex items-center">

<div className="w-full">

<p className="text-gray-700/80 text-base leading-relaxed tracking-wide font-light">

{typewriterText}

{isTyping && (

<span className="inline-block w-0.5 h-5 bg-amber-500 ml-1 animate-pulse"></span>

)}

</p>

{!isTyping && typewriterText && (

<div className="mt-6 pt-4 border-t border-gray-300/30 animate-in fade-in">

<div className="flex items-center gap-2 text-xs text-gray-500/60">

<div className="w-2 h-2 bg-green-400 rounded-full"></div>

<span>分析完成 · 基于 {moods.length} 条情绪记录</span>

</div>

</div>

)}

</div>

</div>

</div>

</div>

</div>

</div>

</div>

</div>,

document.body

)}



{openMenuId && <PortalMenu mood={moods.find(m => m.id === openMenuId)} position={menuPosition} />}

<Toast show={toast.show} message={toast.message} type={toast.type} />



<style jsx global>{`

.preserve-3d { transform-style: preserve-3d; }

.backface-hidden { backface-visibility: hidden; }

.custom-scrollbar::-webkit-scrollbar { width: 4px; }

.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.05); border-radius: 10px; }

`}</style>

</div>

);

}


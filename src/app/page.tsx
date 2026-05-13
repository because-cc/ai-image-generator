'use client';

import { useState } from 'react';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<{ prompt: string; url: string }[]>([]);

  async function generate() {
    if (!prompt.trim()) return;
    setLoading(true);
    setError('');
    setImageUrl('');

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        body: JSON.stringify({ prompt: prompt.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || '生成失败');
      }

      setImageUrl(data.imageUrl);
      setHistory(prev => [{ prompt: prompt.trim(), url: data.imageUrl }, ...prev]);
    } catch (e) {
      setError(e instanceof Error ? e.message : '生成失败，请检查 API Key 是否配置正确');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            AI 图片生成器
          </h1>
          <p className="mt-3 text-gray-500 text-lg">
            输入描述文字，AI 为你生成独一无二的图片
          </p>
        </header>

        <div className="bg-white rounded-2xl shadow-sm border p-6 mb-8">
          <div className="flex gap-3">
            <input
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !loading && generate()}
              placeholder="例如：一只在月球上散步的猫，卡通风格，星空背景"
              className="flex-1 px-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent text-base"
              disabled={loading}
            />
            <button
              onClick={generate}
              disabled={loading}
              className="px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium
                         disabled:opacity-50 disabled:cursor-not-allowed hover:from-indigo-700 hover:to-purple-700
                         transition-all active:scale-95 whitespace-nowrap"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  生成中...
                </span>
              ) : '生成'}
            </button>
          </div>

          {error && (
            <p className="mt-3 text-red-500 text-sm">{error}</p>
          )}
        </div>

        {imageUrl && (
          <div className="bg-white rounded-2xl shadow-sm border p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-700">生成结果</h2>
              <a
                href={imageUrl}
                download={`ai-image-${Date.now()}.png`}
                className="text-sm text-indigo-600 hover:text-indigo-700 underline"
              >
                下载图片
              </a>
            </div>
            <img
              src={imageUrl}
              alt="生成的图片"
              className="w-full max-w-xl mx-auto rounded-xl shadow-md"
            />
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-2xl shadow-sm border p-6 mb-8">
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <svg className="animate-spin h-10 w-10 text-indigo-500 mx-auto mb-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <p className="text-gray-400">AI 正在创作中，请稍候...</p>
                <p className="text-gray-300 text-sm mt-1">通常需要 10-30 秒</p>
              </div>
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-700 mb-4">历史记录</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {history.slice(1).map((item, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setPrompt(item.prompt);
                    setImageUrl(item.url);
                  }}
                  className="group relative rounded-xl overflow-hidden shadow-sm border hover:shadow-md transition-shadow"
                >
                  <img
                    src={item.url}
                    alt={item.prompt}
                    className="w-full aspect-square object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}

        {!imageUrl && !loading && (
          <div className="text-center py-16 text-gray-400">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p>在上方输入描述，点击"生成"按钮</p>
            <p className="text-sm mt-1">试试："夕阳下的海滩，油画风格"</p>
          </div>
        )}
      </div>
    </div>
  );
}

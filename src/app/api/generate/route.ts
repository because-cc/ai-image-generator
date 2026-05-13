import https from 'node:https';

const SILICONFLOW_API_KEY = process.env.SILICONFLOW_API_KEY;

const agent = new https.Agent({ rejectUnauthorized: false });

async function callSiliconFlow(prompt: string) {
  return new Promise<{ url: string }>((resolve, reject) => {
    const body = JSON.stringify({
      model: 'Tongyi-MAI/Z-Image-Turbo',
      prompt,
      image_size: '1024x1024',
      batch_size: 1,
    });

    const req = https.request(
      'https://api.siliconflow.cn/v1/images/generations',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${SILICONFLOW_API_KEY}`,
        },
        agent,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const json = JSON.parse(data);
            if (!res.statusCode || res.statusCode >= 400) {
              reject(new Error(json.message || json.error?.message || '生成失败'));
              return;
            }
            const imageUrl = json.images?.[0]?.url;
            if (imageUrl) {
              resolve({ url: imageUrl });
            } else {
              reject(new Error('未获取到图片数据'));
            }
          } catch {
            reject(new Error('解析响应失败'));
          }
        });
      },
    );

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

export async function POST(req: Request) {
  const { prompt } = await req.json();

  if (!prompt || typeof prompt !== 'string') {
    return Response.json({ error: '请输入图片描述' }, { status: 400 });
  }

  try {
    const { url } = await callSiliconFlow(prompt);
    return Response.json({ imageUrl: url });
  } catch (error) {
    console.error('Image generation failed:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : '生成失败，请稍后重试' },
      { status: 500 },
    );
  }
}

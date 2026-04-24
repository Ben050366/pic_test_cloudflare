const HIVE_API_URL = 'https://api.thehive.ai/api/v3/hive/ai-generated-and-deepfake-content-detection';

export const onRequest = async (context) => {
    const { request, env } = context;
    const HIVE_SECRET_KEY = env.HIVE_SECRET_KEY || '6XRi12JquRoMFWJXC02tpw==';
    
    const MAX_REQUESTS_PER_IP = 10;

    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (request.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers });
    }

    if (request.method === 'GET') {
        return new Response(JSON.stringify({
            success: true,
            used: 0,
            max: MAX_REQUESTS_PER_IP,
            remaining: MAX_REQUESTS_PER_IP
        }), {
            status: 200,
            headers: { ...headers, 'Content-Type': 'application/json' }
        });
    }

    if (request.method !== 'POST') {
        return new Response(JSON.stringify({ success: false, message: '方法不允许' }), {
            status: 405,
            headers: { ...headers, 'Content-Type': 'application/json' }
        });
    }

    try {
        const contentType = request.headers.get('content-type') || '';
        const requestBody = await request.arrayBuffer();

        const hiveHeaders = {
            'authorization': `Bearer ${HIVE_SECRET_KEY}`
        };
        if (contentType) {
            hiveHeaders['Content-Type'] = contentType;
        }

        const hiveResponse = await fetch(HIVE_API_URL, {
            method: 'POST',
            headers: hiveHeaders,
            body: requestBody
        });

        const resultData = await hiveResponse.json();

        if (!hiveResponse.ok) {
            return new Response(JSON.stringify({
                success: false,
                message: 'HIVE API调用失败',
                error: resultData
            }), {
                status: hiveResponse.status,
                headers: { ...headers, 'Content-Type': 'application/json' }
            });
        }

        return new Response(JSON.stringify({
            success: true,
            raw: resultData,
            used: 0,
            max: MAX_REQUESTS_PER_IP,
            remaining: MAX_REQUESTS_PER_IP
        }), {
            status: 200,
            headers: { ...headers, 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('ERROR:', error);
        return new Response(JSON.stringify({
            success: false,
            message: '服务器内部错误',
            error: error.message
        }), {
            status: 500,
            headers: { ...headers, 'Content-Type': 'application/json' }
        });
    }
};

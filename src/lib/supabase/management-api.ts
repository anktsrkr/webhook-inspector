/**
 * Supabase Management API client
 * Provides functions to interact with Supabase projects via the Management API
 */

interface Project {
    id: string;
    ref: string;
    name: string;
    organization_id: string;
    region: string;
    status: string;
}

interface ProjectCredentials {
    url: string;
    anonKey: string;
}

/**
 * Fetch all projects accessible to the authenticated user
 */
export async function getProjects(accessToken: string): Promise<Project[]> {
    const response = await fetch('https://api.supabase.com/v1/projects', {
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch projects');
    }

    return response.json();
}

/**
 * Get project credentials (URL and anon key) for a specific project
 */
export async function getProjectCredentials(
    accessToken: string,
    projectRef: string
): Promise<ProjectCredentials> {
    const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/api-keys`, {
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch project credentials');
    }

    const keys = await response.json();
    const anonKey = keys.find((key: any) => key.name === 'anon')?.api_key;

    if (!anonKey) {
        throw new Error('Anon key not found for project');
    }

    // Construct project URL
    const url = `https://${projectRef}.supabase.co`;

    return { url, anonKey };
}

/**
 * Deploy SQL schema to a Supabase project
 */
export async function deploySchema(
    accessToken: string,
    projectRef: string,
    sql: string
): Promise<void> {
    const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/database/query`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: sql }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to deploy schema');
    }
}

/**
 * Deploy an edge function to a Supabase project
 */
export async function deployEdgeFunction(
    accessToken: string,
    projectRef: string,
    functionName: string,
    functionCode: string
): Promise<string> {
    // Create import map for Deno dependencies
    const importMap = {
        imports: {
            '@supabase/supabase-js': 'https://esm.sh/@supabase/supabase-js@2'
        }
    };

    // Deploy the function code (this endpoint handles both create and update)
    const formData = new FormData();

    // Add the main function file
    const codeBlob = new Blob([functionCode], { type: 'text/typescript' });
    formData.append('file', codeBlob, 'index.ts');

    // Add import map
    const importMapBlob = new Blob([JSON.stringify(importMap, null, 2)], { type: 'application/json' });
    formData.append('file', importMapBlob, 'import_map.json');

    // Add metadata with import map reference
    formData.append('metadata', JSON.stringify({
        entrypoint_path: 'index.ts',
        import_map_path: 'import_map.json',
        name: functionName,
        verify_jwt: false
    }));

    // Add timestamp to force new deployment
    const timestamp = Date.now();
    const deployResponse = await fetch(
        `https://api.supabase.com/v1/projects/${projectRef}/functions/deploy?slug=${functionName}&t=${timestamp}`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                // Do NOT set Content-Type here, let fetch set it with boundary
            },
            body: formData,
        }
    );

    if (!deployResponse.ok) {
        const errorText = await deployResponse.text();
        let errorMessage = 'Failed to deploy function code';
        try {
            const errorJson = JSON.parse(errorText);
            errorMessage = errorJson.message || errorMessage;
        } catch {
            errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
    }

    const result = await deployResponse.json();
    console.log('Edge function deployment result:', result);

    // Return the function URL
    return `https://${projectRef}.supabase.co/functions/v1/${functionName}`;
}

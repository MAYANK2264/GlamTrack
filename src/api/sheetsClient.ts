const BASE_URL = 'https://sheets.googleapis.com/v4/spreadsheets';

export const sheetsGet = async (sheetId: string, range: string, accessToken: string) => {
    const url = `${BASE_URL}/${sheetId}/values/${encodeURIComponent(range)}`;
    const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) throw new Error(`Sheets GET failed: ${res.statusText}`);
    return res.json();
};

export const sheetsAppend = async (sheetId: string, range: string, values: any[], accessToken: string) => {
    const url = `${BASE_URL}/${sheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;
    const body = { values: [values] };
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Sheets APPEND failed: ${res.statusText}`);
    return res.json();
};

export const sheetsUpdate = async (sheetId: string, range: string, values: any[], accessToken: string) => {
    const url = `${BASE_URL}/${sheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`;
    const body = { values: [values] };
    const res = await fetch(url, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Sheets UPDATE failed: ${res.statusText}`);
    return res.json();
};

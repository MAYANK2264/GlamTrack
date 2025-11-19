export const driveListImages = async (folderId: string, accessToken: string) => {
    const q = `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`;
    const fields = 'files(id, name, mimeType, thumbnailLink, webViewLink, webContentLink)';
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=${encodeURIComponent(fields)}`;

    const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) throw new Error(`Drive LIST failed: ${res.statusText}`);
    return res.json();
};

export const driveUploadBase64 = async (folderId: string, base64Data: string, filename: string, mimeType: string, accessToken: string) => {
    const boundary = '-------314159265358979323846';
    const metadata = {
        name: filename,
        mimeType,
        parents: [folderId],
    };

    const multipartRequestBody =
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
        JSON.stringify(metadata) +
        `\r\n` +
        `--${boundary}\r\nContent-Type: ${mimeType}\r\n\r\n` +
        base64Data + // Ensure this is raw base64 without data:image/png;base64, prefix if the caller strips it
        `\r\n` +
        `--${boundary}--`;

    const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipartRequestBody,
    });

    if (!res.ok) throw new Error(`Drive UPLOAD failed: ${res.statusText}`);
    return res.json();
};

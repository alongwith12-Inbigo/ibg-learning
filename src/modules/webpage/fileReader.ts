export interface ImportedMaterialFileResult {
  ok: boolean;
  title?: string;
  content?: string;
  error?: string;
}

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_EXTS = new Set(['txt', 'md', 'csv', 'html', 'htm', 'json']);
const ATTACH_RECOMMENDED_EXTS = new Set(['pdf', 'hwp', 'hwpx', 'doc', 'docx']);

function stripHtmlTagsSafely(htmlText: string): string {
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, 'text/html');
    const removable = doc.querySelectorAll('script, style, noscript, template');
    removable.forEach((el) => el.remove());
    const text = doc.body?.textContent ?? doc.documentElement?.textContent ?? '';
    return text
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  return htmlText
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function readMaterialFile(file: File): Promise<ImportedMaterialFileResult> {
  const dotIdx = file.name.lastIndexOf('.');
  const ext = dotIdx >= 0 ? file.name.slice(dotIdx + 1).toLowerCase() : '';
  const baseName = dotIdx >= 0 ? file.name.slice(0, dotIdx) : file.name;

  if (ATTACH_RECOMMENDED_EXTS.has(ext)) {
    return {
      ok: false,
      error: `PDF, 한글(HWP/HWPX), 워드(DOC/DOCX) 파일은 브라우저에서 바로 읽기 어렵습니다. 위 자료 전달 방식에서 "AI에 파일로 첨부"를 선택해 주세요.`,
    };
  }

  if (!ALLOWED_EXTS.has(ext)) {
    return {
      ok: false,
      error: `지원하지 않는 파일 형식입니다. txt, md, csv, html, json 파일만 불러올 수 있습니다.`,
    };
  }

  if (file.size > MAX_FILE_BYTES) {
    return {
      ok: false,
      error: `파일 크기가 2MB를 초과합니다. 더 작은 파일이나 단원별 파일로 나누어 불러와 주세요.`,
    };
  }

  try {
    const rawText = await file.text();

    if (ext === 'html' || ext === 'htm') {
      const cleaned = stripHtmlTagsSafely(rawText);
      if (!cleaned) {
        return {
          ok: false,
          error: 'HTML 파일에서 추출할 수 있는 텍스트가 없습니다.',
        };
      }
      return { ok: true, title: baseName, content: cleaned };
    }

    if (ext === 'json') {
      try {
        const parsed = JSON.parse(rawText);
        return {
          ok: true,
          title: baseName,
          content: JSON.stringify(parsed, null, 2),
        };
      } catch {
        return {
          ok: false,
          error: 'JSON 파일 구문이 올바르지 않아 불러올 수 없습니다.',
        };
      }
    }

    const trimmed = rawText.replace(/\r\n/g, '\n').trim();
    if (!trimmed) {
      return {
        ok: false,
        error: '파일 안에 내용이 비어 있습니다.',
      };
    }

    return { ok: true, title: baseName, content: trimmed };
  } catch {
    return {
      ok: false,
      error: '파일을 읽는 중 오류가 발생했습니다.',
    };
  }
}

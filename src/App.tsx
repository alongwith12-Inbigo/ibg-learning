import { useEffect, useState } from 'react';
import {
  getToolModuleById,
  parseToolIdFromHash,
  ToolModuleId,
} from './shell/modules';
import { TopNavBar } from './shell/TopNavBar';
import { HomeGateView } from './shell/HomeGateView';
import { DocumentStudioTool } from './modules/document-studio/DocumentStudioTool';
import { QuestOnTool } from './modules/queston/QuestOnTool';
import { WebpagePromptTool } from './modules/webpage/WebpagePromptTool';

export default function App() {
  const [activeToolId, setActiveToolId] = useState<ToolModuleId | null>(() =>
    typeof window !== 'undefined' ? parseToolIdFromHash(window.location.hash) : null
  );

  useEffect(() => {
    const syncFromLocation = () => {
      setActiveToolId(parseToolIdFromHash(window.location.hash));
    };

    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  const handleSelectTool = (toolId: ToolModuleId) => {
    const targetHash = `#/${toolId}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setActiveToolId(toolId);
    window.scrollTo({ top: 0 });
  };

  const handleGoHome = () => {
    if (window.location.hash) {
      window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`);
    }
    setActiveToolId(null);
    window.scrollTo({ top: 0 });
  };

  const activeTool = activeToolId ? getToolModuleById(activeToolId) : null;

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 flex flex-col">
      <TopNavBar activeTool={activeTool} onGoHome={handleGoHome} />

      <div className="flex-1">
        {!activeToolId && <HomeGateView onSelectTool={handleSelectTool} />}

        {activeToolId === 'reading' && activeTool && (
          <DocumentStudioTool
            key="reading"
            toolId="reading"
            fixedDocumentType="reading_worksheet"
            accentColor={activeTool.accentColor}
          />
        )}

        {activeToolId === 'project' && activeTool && (
          <DocumentStudioTool
            key="project"
            toolId="project"
            fixedDocumentType="vocational_project"
            accentColor={activeTool.accentColor}
          />
        )}

        {activeToolId === 'queston' && <QuestOnTool onGoHome={handleGoHome} />}

        {activeToolId === 'webpage' && <WebpagePromptTool onGoHome={handleGoHome} />}
      </div>
    </div>
  );
}

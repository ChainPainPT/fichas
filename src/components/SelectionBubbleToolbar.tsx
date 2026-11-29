import React, { useState, useEffect, useRef } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Sigma,
  Sparkles
} from 'lucide-react';

interface Props {
  isEditMode: boolean;
}

export const SelectionBubbleToolbar: React.FC<Props> = ({ isEditMode }) => {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const [selectedText, setSelectedText] = useState('');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isEditMode) {
      setPosition(null);
      return;
    }

    const updatePosition = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.toString().trim()) {
        setPosition(null);
        setSelectedText('');
        setShowColorPicker(false);
        return;
      }

      // Verifica se a seleção está dentro da folha A4
      const anchorNode = selection.anchorNode;
      const worksheetArea = document.getElementById('worksheet-printable-area');
      if (!worksheetArea || !anchorNode || !worksheetArea.contains(anchorNode)) {
        setPosition(null);
        return;
      }

      try {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();

        if (rect.width > 0 && rect.height > 0) {
          setSelectedText(selection.toString());
          setPosition({
            top: Math.max(rect.top - 48, 10),
            left: Math.max(rect.left + rect.width / 2, 120)
          });
        }
      } catch {
        setPosition(null);
      }
    };

    document.addEventListener('selectionchange', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    return () => {
      document.removeEventListener('selectionchange', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isEditMode]);

  if (!isEditMode || !position || !selectedText) return null;

  const executeCommand = (command: string, value: string | undefined = undefined) => {
    try {
      document.execCommand(command, false, value);
    } catch {
      // ignore
    }
  };

  const insertSymbol = (text: string) => {
    try {
      document.execCommand('insertText', false, text);
    } catch {
      // fallback
    }
  };

  const colors = [
    { name: 'Preto Laser', hex: '#0f172a' },
    { name: 'Azul Escolar', hex: '#1e3a8a' },
    { name: 'Verde', hex: '#15803d' },
    { name: 'Âmbar', hex: '#b45309' },
    { name: 'Vermelho', hex: '#dc2626' }
  ];

  return (
    <div
      ref={toolbarRef}
      className="no-print fixed z-50 flex items-center gap-1 bg-slate-900/95 text-white backdrop-blur-md px-2 py-1.5 rounded-xl shadow-2xl border border-slate-700/80 -translate-x-1/2 animate-in fade-in zoom-in-95 duration-100 select-none"
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`
      }}
      onMouseDown={(e) => e.preventDefault()}
    >
      {/* Botões B, I, U, S */}
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          executeCommand('bold');
        }}
        className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-200 hover:text-white cursor-pointer font-bold"
        title="Negrito (Ctrl+B)"
      >
        <Bold className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          executeCommand('italic');
        }}
        className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-200 hover:text-white cursor-pointer italic"
        title="Itálico (Ctrl+I)"
      >
        <Italic className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          executeCommand('underline');
        }}
        className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-200 hover:text-white cursor-pointer underline"
        title="Sublinhado (Ctrl+U)"
      >
        <Underline className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          executeCommand('strikeThrough');
        }}
        className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-200 hover:text-white cursor-pointer"
        title="Rasurar / Riscado"
      >
        <Strikethrough className="w-3.5 h-3.5" />
      </button>

      <div className="h-4 w-px bg-slate-700 mx-0.5" />

      {/* Seletor Rápido de Cores */}
      <div className="flex items-center gap-1 px-1">
        {colors.map((c) => (
          <button
            key={c.hex}
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              executeCommand('foreColor', c.hex);
            }}
            className="w-3.5 h-3.5 rounded-full border border-white/40 hover:scale-125 transition-transform cursor-pointer"
            style={{ backgroundColor: c.hex }}
            title={`Mudar para ${c.name}`}
          />
        ))}
      </div>

      <div className="h-4 w-px bg-slate-700 mx-0.5" />

      {/* Símbolos Rápidos 1.º Ciclo */}
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          insertSymbol(' × ');
        }}
        className="px-1.5 py-0.5 rounded hover:bg-slate-700 text-[11px] font-extrabold cursor-pointer text-amber-300"
        title="Multiplicação (×)"
      >
        ×
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          insertSymbol(' ÷ ');
        }}
        className="px-1.5 py-0.5 rounded hover:bg-slate-700 text-[11px] font-extrabold cursor-pointer text-amber-300"
        title="Divisão (÷)"
      >
        ÷
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          insertSymbol(' [  ] ');
        }}
        className="px-1.5 py-0.5 rounded hover:bg-slate-700 text-[10px] font-bold cursor-pointer text-sky-300"
        title="Caixa [ ▢ ]"
      >
        [ ▢ ]
      </button>

      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          insertSymbol(`$${selectedText}$`);
        }}
        className="px-1.5 py-0.5 rounded hover:bg-indigo-600/80 text-[10px] font-bold cursor-pointer text-indigo-300 flex items-center gap-0.5"
        title="Envolver em fórmula LaTeX ($...$)"
      >
        <Sigma className="w-3 h-3" />
        <span>LaTeX</span>
      </button>
    </div>
  );
};

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Message } from "@/lib/openai";
import ReactMarkdown from "react-markdown";
import SyntaxHighlighter from "react-syntax-highlighter";
import type { ComponentPropsWithoutRef } from "react";
import {
  atomOneDark,
  docco,
} from "react-syntax-highlighter/dist/esm/styles/hljs";
import { useTheme } from "@/components/theme-provider";
import { SourceCarousel } from "./SourceCarousel";
import { ThinkingIndicator } from "./ThinkingIndicator";
import { FiCopy, FiShare2, FiCheck, FiEdit3, FiX } from "react-icons/fi";
import { PerplexityLogo } from "./PerplexityLogo";
import { Textarea } from "./ui/textarea";

interface ChatMessageProps {
  message: Message;
  index: number;
  isFirst?: boolean;
  onRelatedSelect?: (question: string) => void;
  onEdit?: (index: number, newContent: string) => void;
}

export function ChatMessage({
  message,
  index,
  onRelatedSelect,
  onEdit,
}: ChatMessageProps) {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content || "");
  const { theme } = useTheme();

  if (isSystem) return null;

  const handleCopy = async () => {
    if (message.content) {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    if (navigator.share && message.content) {
      await navigator.share({
        title: "Perplexity Answer",
        text: message.content,
      });
    }
  };

  const handleSaveEdit = () => {
    if (editContent.trim() && editContent !== message.content && onEdit) {
      onEdit(index, editContent);
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditContent(message.content || "");
    setIsEditing(false);
  };

  // User message: Display as right-aligned bubble
  if (isUser) {
    return (
      <div className="w-full pt-6 pb-2 px-4 md:px-0 group">
        <div className="max-w-3xl mx-auto flex flex-col items-end gap-2">
          {isEditing ?
            <div className="w-full max-w-[80%] flex flex-col gap-2">
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full bg-card border-border/50 rounded-xl p-3 text-sm focus-visible:ring-primary/30"
                rows={3}
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={handleCancelEdit}
                  className="px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                  <FiX className="w-3 h-3" />
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-4 py-1 text-xs font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                  Save & Regenerate
                </button>
              </div>
            </div>
          : <>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditing(true)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-muted-foreground hover:text-foreground bg-muted/30 hover:bg-muted rounded-md transition-all duration-200"
                  title="Edit message">
                  <FiEdit3 className="w-3.5 h-3.5" />
                </button>
                <div className="max-w-full bg-primary text-primary-foreground px-4 py-3 rounded-2xl rounded-br-md shadow-sm">
                  <p className="text-sm md:text-base leading-relaxed">
                    {message.content}
                  </p>
                </div>
              </div>
            </>}
        </div>
      </div>
    );
  }

  // Assistant message: Structured answer with sources
  const formattedContent = (message.content || "").replace(
    /\[(\d+)\]/g,
    "[$1](#source-$1)",
  );

  return (
    <div className="w-full px-4 md:px-0 pb-8">
      <div className="max-w-3xl mx-auto">
        {/* Answer Section - Clean, flat, no bubbles */}
        <div className="mt-6">
          <div className="flex items-center gap-2 mb-4">
            <PerplexityLogo size="sm" />
            <span className="text-sm font-medium text-muted-foreground">
              Answer
            </span>
          </div>

          {message.content ?
            <>
              <div className="prose prose-neutral dark:prose-invert max-w-none text-foreground leading-relaxed text-base">
                <ReactMarkdown
                  components={{
                    a: ({ children, href }) => {
                      const isCitation = href?.startsWith("#source-");
                      if (isCitation) {
                        return (
                          <sup className="mx-0.5 select-none">
                            <a
                              href={href}
                              className="inline-flex items-center justify-center w-3.5 h-3.5 text-[9px] font-bold text-primary bg-primary/10 rounded-full hover:bg-primary/20 transition-colors no-underline border border-primary/20"
                              onClick={(e) => {
                                e.preventDefault();
                                const sourceIdx =
                                  parseInt(href.split("-")[1]) - 1;
                                const sourceElements =
                                  document.querySelectorAll(
                                    "[data-source-index]",
                                  );
                                if (sourceElements[sourceIdx]) {
                                  sourceElements[sourceIdx].scrollIntoView({
                                    behavior: "smooth",
                                    block: "center",
                                  });
                                }
                              }}>
                              {children}
                            </a>
                          </sup>
                        );
                      }
                      return (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline font-medium">
                          {children}
                        </a>
                      );
                    },
                    p: ({ children }) => (
                      <p className="mb-4 last:mb-0">{children}</p>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-disc pl-5 mb-4 space-y-1">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal pl-5 mb-4 space-y-1">
                        {children}
                      </ol>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-semibold text-foreground">
                        {children}
                      </strong>
                    ),
                    code: ({
                      className,
                      children,
                      ...props
                    }: ComponentPropsWithoutRef<"code">) => {
                      const match = /language-(\w+)/.exec(className || "");
                      const language = match ? match[1] : "text";
                      const codeString = String(children).replace(/\n$/, "");
                      const inline = !className;

                      if (inline) {
                        return (
                          <code
                            className="px-1.5 py-0.5 rounded-md bg-muted/60 font-mono text-sm text-primary"
                            {...props}>
                            {children}
                          </code>
                        );
                      }

                      return (
                        <div
                          className={cn(
                            "relative w-full overflow-hidden rounded-lg my-4 border border-border/50",
                            theme === "dark" ? "bg-[#282c34]" : "bg-[#f8f8f8]",
                          )}>
                          {/* Code Header */}
                          <div
                            className={cn(
                              "flex items-center justify-between px-4 py-2 border-b text-xs select-none",
                              theme === "dark" ?
                                "bg-[#21252b] border-white/10 text-gray-400"
                              : "bg-[#e5e7eb] border-gray-300 text-gray-600",
                            )}>
                            <span className="font-mono font-medium lowercase">
                              {language}
                            </span>
                            <button
                              onClick={async () => {
                                await navigator.clipboard.writeText(codeString);
                                // You might want a toast here
                              }}
                              className={cn(
                                "flex items-center gap-1.5 transition-colors",
                                theme === "dark" ? "hover:text-white" : (
                                  "hover:text-black"
                                ),
                              )}>
                              <FiCopy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </button>
                          </div>

                          {/* Code Content */}
                          <div className="w-full overflow-x-auto">
                            <SyntaxHighlighter
                              language={language}
                              style={theme === "dark" ? atomOneDark : docco}
                              customStyle={{
                                margin: 0,
                                padding: "1.5rem",
                                background: "transparent",
                                fontSize: "0.875rem",
                                lineHeight: "1.5",
                              }}
                              wrapLongLines={false} // Allow horizontal scroll for overflow
                              PreTag="div">
                              {codeString}
                            </SyntaxHighlighter>
                          </div>
                        </div>
                      );
                    },
                    pre: ({ children }) => (
                      <div className="not-prose">{children}</div>
                    ),
                  }}>
                  {formattedContent}
                </ReactMarkdown>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 mt-6 pt-4 border-t border-border/30">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground bg-muted/30 hover:bg-muted rounded-lg transition-colors">
                  {copied ?
                    <FiCheck className="w-3.5 h-3.5 text-green-500" />
                  : <FiCopy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground bg-muted/30 hover:bg-muted rounded-lg transition-colors">
                  <FiShare2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </div>

              {/* Sources Section */}
              <div className="mt-8">
                {message.sources && message.sources.length > 0 && (
                  <SourceCarousel sources={message.sources} />
                )}
              </div>
            </>
          : <ThinkingIndicator />}
        </div>
      </div>
    </div>
  );
}

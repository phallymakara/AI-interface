import {
  FiPlus,
  FiMessageSquare,
  FiTrash2,
  FiHome,
  FiChevronsLeft,
  FiChevronsRight,
  FiSettings,
  FiSmartphone,
  FiEdit2,
  FiCheck,
  FiX,
} from "react-icons/fi";
import { useState } from "react";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { useChatStore } from "@/lib/store";
import { cn } from "@/lib/utils";
// import logo from "../assets/proseth.svg";
import { PerplexityLogo } from "@/components/PerplexityLogo";
import { Input } from "./ui/input";

interface SidebarProps {
  isMobileOpen?: boolean;
  isDesktopCollapsed?: boolean;
  onMobileClose?: () => void;
  onDesktopToggle?: () => void;
}

export function Sidebar({
  isMobileOpen = false,
  isDesktopCollapsed = false,
  onMobileClose,
  onDesktopToggle,
}: SidebarProps) {
  const {
    conversations,
    activeConversationId,
    createConversation,
    setActiveConversation,
    deleteConversation,
    updateConversationTitle,
  } = useChatStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const handleNewChat = () => {
    createConversation();
    onMobileClose?.();
  };

  const handleSelectConversation = (id: string) => {
    if (editingId) return; // Don't switch if editing
    setActiveConversation(id);
    onMobileClose?.();
  };

  const handleDeleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    deleteConversation(id);
  };

  const handleStartRename = (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setEditingId(id);
    setEditTitle(title);
  };

  const handleSaveRename = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (editingId && editTitle.trim()) {
      updateConversationTitle(editingId, editTitle.trim());
    }
    setEditingId(null);
  };

  const handleCancelRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const handleNavigation = (hash: string) => {
    window.location.hash = hash;
    onMobileClose?.();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed md:relative inset-y-0 left-0 z-50 bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300 ease-in-out",
          isMobileOpen ? "translate-x-0" : "-translate-x-full",
          "md:translate-x-0",
          isDesktopCollapsed ? "md:w-16" : "md:w-52",
          "w-56",
        )}>
        {/* Logo & Collapse Toggle */}
        <div className="p-3 border-b border-sidebar-border flex items-center justify-between flex-shrink-0 min-h-[64px]">
          <div
            className={cn(
              "flex items-center transition-all duration-200",
              isDesktopCollapsed ?
                "md:opacity-0 md:w-0 overflow-hidden"
              : "md:opacity-100",
            )}>
            <PerplexityLogo size="md" />
          </div>

          <Button
            onClick={onDesktopToggle}
            className="hidden md:flex h-8 w-8 text-black dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            variant="ghost"
            size="icon"
            title={isDesktopCollapsed ? "Expand" : "Collapse"}>
            {isDesktopCollapsed ?
              <FiChevronsRight className="w-4 h-4" />
            : <FiChevronsLeft className="w-4 h-4" />}
          </Button>
        </div>

        {/* Main Navigation */}
        <div className="p-2 space-y-1 flex-shrink-0">
          <Button
            onClick={handleNewChat}
            className={cn(
              "w-full gap-3 text-sm h-10 justify-start bg-sidebar-border/50 hover:bg-sidebar-border text-foreground border border-sidebar-border mb-2 rounded-full",
              isDesktopCollapsed &&
                "md:justify-center md:px-0 md:w-10 md:h-10 md:rounded-lg",
            )}
            variant="ghost"
            title="New Chat">
            <FiPlus className="w-4 h-4 flex-shrink-0" />
            <span className={cn(isDesktopCollapsed && "md:hidden", "truncate")}>
              New Chat
            </span>
          </Button>

          <Button
            onClick={() => handleNavigation("#/")}
            className={cn(
              "w-full gap-3 text-sm h-9 justify-start text-muted-foreground hover:text-foreground",
              isDesktopCollapsed && "md:justify-center md:px-0",
            )}
            variant="ghost"
            title="Home">
            <FiHome className="w-4 h-4 flex-shrink-0" />
            <span className={cn(isDesktopCollapsed && "md:hidden", "truncate")}>
              Home
            </span>
          </Button>
        </div>

        {/* Thread History */}
        <div
          className={cn(
            "flex-1 flex flex-col min-h-0 mt-2",
            isDesktopCollapsed && "md:hidden",
          )}>
          <div className="px-4 py-2 text-xs font-semibold text-muted-foreground/50 uppercase tracking-wider flex-shrink-0">
            Recently History
          </div>

          <ScrollArea className="flex-1 min-h-0">
            <div className="space-y-0.5 pb-4 px-2">
              {conversations.length === 0 ?
                <div className="px-3 py-6 text-center text-[13px] text-muted-foreground/40 italic">
                  No history yet
                </div>
              : conversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    onClick={() => handleSelectConversation(conversation.id)}
                    className={cn(
                      "group flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm cursor-pointer transition-all duration-200 relative w-full min-w-0",
                      activeConversationId === conversation.id ?
                        "bg-sidebar-accent/80 text-foreground font-medium"
                      : "text-muted-foreground hover:bg-sidebar-accent/40 hover:text-foreground",
                    )}>
                    <FiMessageSquare className={cn(
                      "w-4 h-4 shrink-0 transition-colors",
                      activeConversationId === conversation.id ? "text-primary" : "text-muted-foreground/50 group-hover:text-muted-foreground"
                    )} />
                    
                    {editingId === conversation.id ?
                      <form 
                        onSubmit={handleSaveRename}
                        className="flex-1 flex items-center gap-1 min-w-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="flex-1 h-7 text-xs py-0 px-2 bg-background border border-primary/30 rounded focus:outline-none focus:ring-1 focus:ring-primary/20 min-w-0 w-full shrink"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveRename();
                            if (e.key === "Escape") handleCancelRename(e as any);
                          }}
                          onBlur={() => handleSaveRename()}
                        />
                      </form>
                    : <>
                        <div className="flex-1 min-w-0">
                          <span 
                            className="block truncate select-none text-[13px] leading-relaxed"
                            onDoubleClick={(e) => handleStartRename(conversation.id, conversation.title, e)}
                          >
                            {conversation.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0 ml-auto">
                          <button
                            className={cn(
                              "p-1 rounded transition-colors shrink-0",
                              activeConversationId === conversation.id ?
                                "text-foreground/70 hover:text-foreground hover:bg-sidebar-accent"
                              : "opacity-0 group-hover:opacity-100 text-muted-foreground/60 hover:text-foreground hover:bg-sidebar-accent"
                            )}
                            onClick={(e) => handleStartRename(conversation.id, conversation.title, e)}
                            onMouseDown={(e) => e.stopPropagation()}
                            title="Rename">
                            <FiEdit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            className={cn(
                              "p-1 rounded transition-colors shrink-0",
                              activeConversationId === conversation.id ?
                                "text-foreground/70 hover:text-destructive hover:bg-sidebar-accent"
                              : "opacity-0 group-hover:opacity-100 text-muted-foreground/60 hover:text-destructive hover:bg-sidebar-accent"
                            )}
                            onClick={(e) => handleDeleteConversation(conversation.id, e)}
                            onMouseDown={(e) => e.stopPropagation()}
                            title="Delete">
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    }
                  </div>
                ))
              }
            </div>
          </ScrollArea>
        </div>

        {/* Bottom Section (Footer) */}
        <div className="p-2 border-t border-sidebar-border mt-auto flex-shrink-0 space-y-1">
          <Button
            onClick={() => handleNavigation("#/not-implemented")}
            className={cn(
              "w-full gap-3 text-sm h-9 justify-start text-muted-foreground hover:text-foreground",
              isDesktopCollapsed && "md:justify-center md:px-0",
            )}
            variant="ghost"
            title="Document">
            <FiSmartphone className="w-4 h-4 flex-shrink-0" />
            <span className={cn(isDesktopCollapsed && "md:hidden", "truncate")}>
              Document
            </span>
          </Button>

          <div
            className={cn(
              "hidden md:block transition-all",
              isDesktopCollapsed && "hidden",
            )}>
            <div className="h-px bg-sidebar-border my-1 mx-2"></div>
          </div>

          <Button
            onClick={() => handleNavigation("#/not-implemented")}
            className={cn(
              "w-full gap-3 text-sm h-9 justify-start text-muted-foreground hover:text-foreground",
              isDesktopCollapsed && "md:justify-center md:px-0",
            )}
            variant="ghost"
            title="Settings">
            <FiSettings className="w-4 h-4 flex-shrink-0" />
            <span className={cn(isDesktopCollapsed && "md:hidden", "truncate")}>
              Settings
            </span>
          </Button>

          <div
            className={cn(
              "flex items-center justify-between px-2 py-2 mt-1",
              isDesktopCollapsed && "hidden",
            )}>
            <div className="flex flex-col">
              <span className="text-xs font-medium text-foreground">Premium</span>
              <span className="text-[10px] text-muted-foreground">Plan</span>
            </div>
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
          </div>
        </div>
      </aside>
    </>
  );
}

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Target,
  Users,
  TrendingUp,
  Calendar,
  Brain,
  Lightbulb,
  BarChart3,
  Zap,
  CheckCircle,
  Circle,
  Plus,
  Edit3,
  Save,
  X,
  RefreshCw,
  Download,
  Share2,
  Layers,
  Settings,
  Award,
  Rocket,
  FileText,
  Clock,
  Eye,
  Trash2,
} from "lucide-react";

// Import our world-class components
import {
  Button,
  Card,
  Input,
  Badge,
  QuickActionCard,
  ProgressBar,
  TabHeader,
  GradientText,
} from "./ui/WorldClassComponents";

// Import types
import { ContentStrategyPlanOutput } from "../types";
import { PremiumContentStrategy } from "./PremiumContentStrategy";

interface StrategyGoal {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  deadline?: Date;
  progress: number;
}

interface ContentPillar {
  id: string;
  name: string;
  description: string;
  color: string;
  percentage: number;
  topics: string[];
}

interface PlatformStrategy {
  platform: string;
  focus: string;
  postFrequency: string;
  audienceSize: string;
  engagementRate: string;
  topContentTypes: string[];
}

interface GeneratedStrategy {
  id: string;
  name: string;
  createdAt: Date;
  strategy: ContentStrategyPlanOutput;
  niche?: string;
  config?: any;
}

interface StrategyWorldClassProps {
  onCreateStrategy?: () => void;
  onEditStrategy?: (strategyId: string) => void;
  onExportStrategy?: () => void;
  generatedStrategies?: GeneratedStrategy[];
  onViewStrategy?: (strategy: GeneratedStrategy) => void;
  onDeleteStrategy?: (strategyId: string) => void;
  onExportStrategyData?: (strategy: GeneratedStrategy) => void;
  onSendToCanvas?: (content: string, title: string) => void;
  onSendStrategyMindMap?: (content: string, strategyPlan: ContentStrategyPlanOutput) => void;
  onAddToCalendar?: (selectedItems?: any[]) => void;
  isPremium?: boolean;
  onUpgrade?: () => void;
}

const StrategyWorldClass: React.FC<StrategyWorldClassProps> = ({
  onCreateStrategy,
  onEditStrategy,
  onExportStrategy,
  generatedStrategies = [],
  onViewStrategy,
  onDeleteStrategy,
  onExportStrategyData,
  onSendToCanvas,
  onSendStrategyMindMap,
  onAddToCalendar,
  isPremium = false,
  onUpgrade,
}) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'goals' | 'pillars' | 'platforms' | 'calendar' | 'generated'>('overview');
  const [selectedStrategy, setSelectedStrategy] = useState<GeneratedStrategy | null>(null);
  const [strategyView, setStrategyView] = useState<'list' | 'details'>('list');
  const [editingGoal, setEditingGoal] = useState<string | null>(null);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [showAddGoal, setShowAddGoal] = useState(false);

  // Mock data for demonstration
  const strategyGoals: StrategyGoal[] = [
    {
      id: "1",
      title: "Increase YouTube subscribers by 50K",
      description: "Focus on viral content and consistent posting schedule",
      completed: false,
      priority: "high",
      deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      progress: 68,
    },
    {
      id: "2", 
      title: "Launch TikTok presence",
      description: "Create 20 viral TikToks and reach 100K followers",
      completed: false,
      priority: "high",
      deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      progress: 34,
    },
    {
      id: "3",
      title: "Develop email newsletter",
      description: "Build email list to 10K subscribers",
      completed: true,
      priority: "medium",
      progress: 100,
    },
    {
      id: "4",
      title: "Partner with 5 brands",
      description: "Establish strategic partnerships for Q2",
      completed: false,
      priority: "medium",
      deadline: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
      progress: 20,
    },
  ];

  const contentPillars: ContentPillar[] = [
    {
      id: "1",
      name: "Educational",
      description: "How-to guides and tutorials",
      color: "var(--brand-primary)",
      percentage: 40,
      topics: ["Tutorials", "Tips & Tricks", "Behind the Scenes", "Tools Reviews"],
    },
    {
      id: "2",
      name: "Entertainment",
      description: "Fun and engaging content",
      color: "var(--brand-secondary)",
      percentage: 30,
      topics: ["Challenges", "Reactions", "Funny Moments", "Trends"],
    },
    {
      id: "3",
      name: "Inspirational",
      description: "Motivational and inspiring posts",
      color: "var(--accent-cyan)",
      percentage: 20,
      topics: ["Success Stories", "Motivational Quotes", "Personal Growth"],
    },
    {
      id: "4",
      name: "Community",
      description: "Audience engagement and interaction",
      color: "var(--color-success)",
      percentage: 10,
      topics: ["Q&A Sessions", "Polls", "User Generated Content"],
    },
  ];

  const platformStrategies: PlatformStrategy[] = [
    {
      platform: "YouTube",
      focus: "Long-form educational content",
      postFrequency: "3x/week",
      audienceSize: "284K",
      engagementRate: "4.7%",
      topContentTypes: ["Tutorials", "Reviews", "Vlogs"],
    },
    {
      platform: "TikTok",
      focus: "Quick tips and trending content",
      postFrequency: "Daily",
      audienceSize: "89K",
      engagementRate: "8.2%",
      topContentTypes: ["Quick Tips", "Trends", "Behind Scenes"],
    },
    {
      platform: "Instagram",
      focus: "Visual storytelling",
      postFrequency: "5x/week",
      audienceSize: "156K",
      engagementRate: "6.1%",
      topContentTypes: ["Stories", "Reels", "Carousels"],
    },
    {
      platform: "LinkedIn",
      focus: "Professional insights",
      postFrequency: "2x/week",
      audienceSize: "34K",
      engagementRate: "3.4%",
      topContentTypes: ["Articles", "Industry News", "Career Tips"],
    },
  ];

  const completedGoals = strategyGoals.filter(goal => goal.completed).length;
  const totalGoals = strategyGoals.length;
  const overallProgress = Math.round((completedGoals / totalGoals) * 100);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "var(--color-error)";
      case "medium": return "var(--color-warning)";
      case "low": return "var(--color-success)";
      default: return "var(--text-tertiary)";
    }
  };

  const formatDeadline = (date: Date) => {
    const diffInDays = Math.ceil((date.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
    if (diffInDays < 0) return "Overdue";
    if (diffInDays === 0) return "Due today";
    if (diffInDays === 1) return "Due tomorrow";
    if (diffInDays < 7) return `${diffInDays} days left`;
    if (diffInDays < 30) return `${Math.ceil(diffInDays / 7)} weeks left`;
    return `${Math.ceil(diffInDays / 30)} months left`;
  };

  return (
    <div className="space-y-8">
      <TabHeader
        title="Content Strategy Planner"
        subtitle="AI-powered strategic planning with competitive insights"
        icon={<Target />}
        badge="Pro Planning"
        actions={
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm">
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button variant="secondary" size="sm">
              <Settings className="w-4 h-4" />
              Templates
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                console.log("🎯 StrategyWorldClass: Create Strategy button clicked!");
                console.log("onCreateStrategy prop:", onCreateStrategy);
                if (onCreateStrategy) {
                  console.log("📞 Calling onCreateStrategy...");
                  onCreateStrategy();
                } else {
                  console.error("❌ onCreateStrategy prop is missing!");
                }
              }}
            >
              <Plus className="w-4 h-4" />
              Create Strategy
            </Button>
          </div>
        }
      />

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-[var(--surface-tertiary)] p-1 rounded-xl overflow-x-auto">
        {[
          { id: "overview", label: "Overview", icon: BarChart3 },
          { id: "goals", label: "Goals", icon: Target },
          { id: "pillars", label: "Content Pillars", icon: Layers },
          { id: "platforms", label: "Platforms", icon: Share2 },
          { id: "calendar", label: "Calendar", icon: Calendar },
          { id: "generated", label: "Generated Strategies", icon: FileText },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveSection(id as any)}
            className={`flex items-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all duration-200 whitespace-nowrap ${
              activeSection === id
                ? "bg-[var(--brand-primary)] text-white shadow-lg"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-quaternary)]"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Content based on active section */}
      <AnimatePresence mode="wait">
        {activeSection === "overview" && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            {/* Strategy Health Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="text-center">
                <div className="p-4 rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] text-white mx-auto w-fit mb-4">
                  <Target className="w-8 h-8" />
                </div>
                <h3 className="heading-4 mb-2">
                  <GradientText>{overallProgress}%</GradientText>
                </h3>
                <p className="body-base mb-3">Goals Completed</p>
                <ProgressBar value={overallProgress} color="var(--brand-primary)" />
              </Card>

              <Card className="text-center">
                <div className="p-4 rounded-xl bg-gradient-to-br from-[var(--color-success)] to-[var(--accent-cyan)] text-white mx-auto w-fit mb-4">
                  <TrendingUp className="w-8 h-8" />
                </div>
                <h3 className="heading-4 mb-2">
                  <GradientText>+24%</GradientText>
                </h3>
                <p className="body-base mb-3">Growth This Month</p>
                <Badge variant="success">On Track</Badge>
              </Card>

              <Card className="text-center">
                <div className="p-4 rounded-xl bg-gradient-to-br from-[var(--brand-secondary)] to-[var(--color-warning)] text-white mx-auto w-fit mb-4">
                  <Users className="w-8 h-8" />
                </div>
                <h3 className="heading-4 mb-2">
                  <GradientText>563K</GradientText>
                </h3>
                <p className="body-base mb-3">Total Reach</p>
                <Badge variant="info">Cross-Platform</Badge>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <QuickActionCard
                title="Create Strategy"
                description="Generate a new content strategy"
                icon={<Brain />}
                color="var(--brand-primary)"
                onClick={() => onCreateStrategy?.()}
                badge="AI-Powered"
              />
              <QuickActionCard
                title="Competitor Analysis"
                description="Analyze competitor strategies"
                icon={<BarChart3 />}
                color="var(--brand-secondary)"
                onClick={() => {}}
                badge="Pro"
              />
              <QuickActionCard
                title="Content Calendar"
                description="Plan your content schedule"
                icon={<Calendar />}
                color="var(--accent-cyan)"
                onClick={() => setActiveSection("calendar")}
              />
              <QuickActionCard
                title="Performance Report"
                description="View strategy performance"
                icon={<Award />}
                color="var(--color-success)"
                onClick={() => {}}
                badge="Analytics"
              />
            </div>

            {/* Recent Goals */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="heading-4">Active Goals</h3>
                  <p className="body-base">Track your strategic objectives</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setActiveSection("goals")}>
                  View All
                </Button>
              </div>
              
              <div className="space-y-4">
                {strategyGoals.slice(0, 3).map((goal) => (
                  <div
                    key={goal.id}
                    className="flex items-center space-x-4 p-4 rounded-xl bg-[var(--surface-tertiary)] hover:bg-[var(--surface-quaternary)] transition-all duration-200"
                  >
                    <div className="flex-shrink-0">
                      {goal.completed ? (
                        <CheckCircle className="w-6 h-6 text-[var(--color-success)]" />
                      ) : (
                        <Circle className="w-6 h-6 text-[var(--text-tertiary)]" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <h4 className="font-semibold text-[var(--text-primary)] mb-1">
                        {goal.title}
                      </h4>
                      <div className="flex items-center space-x-4">
                        <ProgressBar
                          value={goal.progress}
                          size="sm"
                          color={
                            goal.progress >= 80 ? "var(--color-success)" :
                            goal.progress >= 50 ? "var(--color-warning)" :
                            "var(--color-error)"
                          }
                        />
                        <span className="text-sm text-[var(--text-secondary)]">
                          {goal.progress}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <Badge
                        variant={
                          goal.priority === "high" ? "error" :
                          goal.priority === "medium" ? "warning" :
                          "success"
                        }
                      >
                        {goal.priority}
                      </Badge>
                      {goal.deadline && (
                        <p className="text-xs text-[var(--text-tertiary)] mt-1">
                          {formatDeadline(goal.deadline)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {activeSection === "goals" && (
          <motion.div
            key="goals"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="heading-3">Strategic Goals</h3>
                <p className="body-base">Manage and track your content strategy objectives</p>
              </div>
              <Button
                variant="primary"
                onClick={() => setShowAddGoal(true)}
              >
                <Plus className="w-4 h-4" />
                Add Goal
              </Button>
            </div>

            {/* Add Goal Form */}
            <AnimatePresence>
              {showAddGoal && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Card>
                    <h4 className="heading-4 mb-4">Create New Goal</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="Goal Title"
                        placeholder="e.g., Increase YouTube subscribers by 50K"
                        value={newGoalTitle}
                        onChange={setNewGoalTitle}
                      />
                      <div>
                        <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                          Priority
                        </label>
                        <select className="input-base">
                          <option value="high">High Priority</option>
                          <option value="medium">Medium Priority</option>
                          <option value="low">Low Priority</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 mt-4">
                      <Button variant="primary">
                        <Save className="w-4 h-4" />
                        Save Goal
                      </Button>
                      <Button variant="ghost" onClick={() => setShowAddGoal(false)}>
                        <X className="w-4 h-4" />
                        Cancel
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Goals List */}
            <div className="space-y-4">
              {strategyGoals.map((goal) => (
                <Card key={goal.id} variant="hover">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 pt-1">
                      {goal.completed ? (
                        <CheckCircle className="w-6 h-6 text-[var(--color-success)]" />
                      ) : (
                        <Circle className="w-6 h-6 text-[var(--text-tertiary)]" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className={`font-semibold text-lg ${
                            goal.completed ? "line-through text-[var(--text-tertiary)]" : "text-[var(--text-primary)]"
                          }`}>
                            {goal.title}
                          </h4>
                          <p className="text-[var(--text-secondary)] mt-1">
                            {goal.description}
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Badge
                            variant={
                              goal.priority === "high" ? "error" :
                              goal.priority === "medium" ? "warning" :
                              "success"
                            }
                          >
                            {goal.priority}
                          </Badge>
                          <Button variant="ghost" size="sm">
                            <Edit3 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {!goal.completed && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-[var(--text-secondary)]">Progress</span>
                            <span className="text-sm font-medium text-[var(--text-primary)]">
                              {goal.progress}%
                            </span>
                          </div>
                          <ProgressBar
                            value={goal.progress}
                            color={
                              goal.progress >= 80 ? "var(--color-success)" :
                              goal.progress >= 50 ? "var(--color-warning)" :
                              "var(--color-error)"
                            }
                          />
                          {goal.deadline && (
                            <p className="text-sm text-[var(--text-tertiary)]">
                              Due: {formatDeadline(goal.deadline)}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {activeSection === "pillars" && (
          <motion.div
            key="pillars"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div>
              <h3 className="heading-3">Content Pillars</h3>
              <p className="body-base">Define the core themes that guide your content strategy</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {contentPillars.map((pillar) => (
                <Card key={pillar.id} variant="hover">
                  <div className="flex items-start space-x-4">
                    <div
                      className="w-4 h-4 rounded-full flex-shrink-0 mt-1"
                      style={{ backgroundColor: pillar.color }}
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="heading-4">{pillar.name}</h4>
                        <span className="text-lg font-bold" style={{ color: pillar.color }}>
                          {pillar.percentage}%
                        </span>
                      </div>
                      <p className="body-base mb-4">{pillar.description}</p>
                      
                      <ProgressBar
                        value={pillar.percentage}
                        color={pillar.color}
                        showLabel={false}
                        className="mb-4"
                      />
                      
                      <div className="flex flex-wrap gap-2">
                        {pillar.topics.map((topic) => (
                          <Badge key={topic} variant="neutral">
                            {topic}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {activeSection === "platforms" && (
          <motion.div
            key="platforms"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div>
              <h3 className="heading-3">Platform Strategies</h3>
              <p className="body-base">Customize your approach for each social media platform</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {platformStrategies.map((strategy) => (
                <Card key={strategy.platform} variant="hover">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="heading-4">{strategy.platform}</h4>
                      <Badge variant="info">{strategy.audienceSize} followers</Badge>
                    </div>
                    
                    <p className="body-base">{strategy.focus}</p>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm text-[var(--text-tertiary)]">Post Frequency</span>
                        <p className="font-medium text-[var(--text-primary)]">{strategy.postFrequency}</p>
                      </div>
                      <div>
                        <span className="text-sm text-[var(--text-tertiary)]">Engagement Rate</span>
                        <p className="font-medium text-[var(--text-primary)]">{strategy.engagementRate}</p>
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-sm text-[var(--text-tertiary)] block mb-2">Top Content Types</span>
                      <div className="flex flex-wrap gap-2">
                        {strategy.topContentTypes.map((type) => (
                          <Badge key={type} variant="success">
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {activeSection === "generated" && (
          <motion.div
            key="generated"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {strategyView === 'list' ? (
              // Generated Strategies List View
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="heading-3">Generated Strategies</h3>
                    <p className="body-base">View and manage your AI-generated content strategies</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge variant="info">{generatedStrategies.length} strategies</Badge>
                    <Button
                      variant="primary"
                      onClick={() => onCreateStrategy?.()}
                    >
                      <Plus className="w-4 h-4" />
                      Generate New Strategy
                    </Button>
                  </div>
                </div>

                {generatedStrategies.length === 0 ? (
                  <Card className="text-center py-12">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] text-white mx-auto w-fit mb-4">
                      <Brain className="w-12 h-12" />
                    </div>
                    <h3 className="heading-4 mb-2">No Strategies Generated Yet</h3>
                    <p className="body-base mb-4 text-[var(--text-secondary)]">
                      Create your first AI-powered content strategy to get started
                    </p>
                    <Button
                      variant="primary"
                      onClick={() => onCreateStrategy?.()}
                    >
                      <Plus className="w-4 h-4" />
                      Generate Your First Strategy
                    </Button>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {generatedStrategies.map((strategy) => (
                      <Card key={strategy.id} variant="hover" className="group">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="heading-4 group-hover:text-[var(--brand-primary)] transition-colors">
                                {strategy.name}
                              </h4>
                              {strategy.niche && (
                                <Badge variant="secondary" className="mt-1">
                                  {strategy.niche}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedStrategy(strategy);
                                  setStrategyView('details');
                                }}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onExportStrategyData?.(strategy)}
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onDeleteStrategy?.(strategy.id)}
                                className="text-[var(--color-error)] hover:text-[var(--color-error)] hover:bg-red-500/10"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <span className="text-sm text-[var(--text-tertiary)] block mb-1">Target Audience</span>
                              <p className="text-sm text-[var(--text-primary)] line-clamp-2">
                                {strategy.strategy.targetAudienceOverview}
                              </p>
                            </div>

                            <div>
                              <span className="text-sm text-[var(--text-tertiary)] block mb-2">Content Pillars</span>
                              <div className="flex flex-wrap gap-2">
                                {strategy.strategy.contentPillars.slice(0, 3).map((pillar, index) => (
                                  <Badge key={index} variant="neutral" className="text-xs">
                                    {pillar.pillarName}
                                  </Badge>
                                ))}
                                {strategy.strategy.contentPillars.length > 3 && (
                                  <Badge variant="neutral" className="text-xs">
                                    +{strategy.strategy.contentPillars.length - 3} more
                                  </Badge>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-sm text-[var(--text-tertiary)]">
                              <div className="flex items-center space-x-1">
                                <Clock className="w-4 h-4" />
                                <span>{strategy.createdAt.toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center space-x-4">
                                <span>{strategy.strategy.goals.length} goals</span>
                                <span>{strategy.strategy.contentPillars.length} pillars</span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-[var(--border-secondary)]">
                            <Button
                              variant="primary"
                              size="sm"
                              className="w-full"
                              onClick={() => {
                                setSelectedStrategy(strategy);
                                setStrategyView('details');
                              }}
                            >
                              <Eye className="w-4 h-4" />
                              View Full Strategy
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            ) : (
              // Strategy Details View - Full PremiumContentStrategy Component
              selectedStrategy && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Button
                        variant="ghost"
                        onClick={() => setStrategyView('list')}
                      >
                        ← Back to Strategies
                      </Button>
                      <div>
                        <h3 className="heading-3">{selectedStrategy.name}</h3>
                        <p className="body-base text-[var(--text-secondary)]">
                          Generated on {selectedStrategy.createdAt.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Button
                        variant="secondary"
                        onClick={() => onExportStrategyData?.(selectedStrategy)}
                      >
                        <Download className="w-4 h-4" />
                        Export
                      </Button>
                      <Button
                        variant="primary"
                        onClick={() => onViewStrategy?.(selectedStrategy)}
                      >
                        <Eye className="w-4 h-4" />
                        Open in Strategy Planner
                      </Button>
                    </div>
                  </div>

                  {/* Full PremiumContentStrategy Component */}
                  <PremiumContentStrategy
                    strategyPlan={selectedStrategy.strategy}
                    isLoading={false}
                    error={null}
                    onGenerateStrategy={() => {}}
                    savedStrategies={[]}
                    isPremium={isPremium}
                    onUpgrade={onUpgrade}
                    onSendToCanvas={onSendToCanvas}
                    onSendStrategyMindMap={onSendStrategyMindMap}
                    onAddToCalendar={onAddToCalendar}
                  />
                </div>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StrategyWorldClass;

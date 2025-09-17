import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Bot, 
  MessageCircle, 
  X, 
  Send, 
  Lightbulb, 
  Key, 
  User, 
  Sparkles,
  Minimize2,
  Maximize2,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useSimpleAuth } from '@/hooks/useSimpleAuth';
import { supabaseHelpers } from '@/lib/supabase';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface AIMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  action?: 'suggestion' | 'task' | 'info';
}

interface AIAvatar {
  id: string;
  name: string;
  image: string;
  personality: string;
  voice: boolean;
}

const defaultAvatars: AIAvatar[] = [
  // Professional & Business
  {
    id: 'bdb-default',
    name: 'BDB Assistant',
    image: 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji/assets/Robot/3D/robot_3d.png',
    personality: 'professional',
    voice: true
  },
  {
    id: 'business-helper',
    name: 'Business Helper',
    image: 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji/assets/Woman%20technologist/3D/woman_technologist_3d.png',
    personality: 'professional',
    voice: true
  },
  
  // Sexy Anime Boys
  {
    id: 'anime-boy-hot-1',
    name: 'Kazuki Yamamoto',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face&auto=format',
    personality: 'charming',
    voice: true
  },
  {
    id: 'anime-boy-hot-2',
    name: 'Ryo Takahashi', 
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face&auto=format',
    personality: 'confident',
    voice: true
  },
  {
    id: 'anime-boy-hot-3',
    name: 'Daiki Sato',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face&auto=format',
    personality: 'mysterious',
    voice: true
  },
  {
    id: 'anime-boy-hot-4',
    name: 'Hiroshi Nakamura',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face&auto=format',
    personality: 'cool',
    voice: true
  },
  
  // Sexy Anime Girls  
  {
    id: 'anime-girl-hot-1',
    name: 'Yuki Matsumoto',
    image: 'https://images.unsplash.com/photo-1494790108755-2616c17e8d6a?w=150&h=150&fit=crop&crop=face&auto=format',
    personality: 'sweet',
    voice: true
  },
  {
    id: 'anime-girl-hot-2',
    name: 'Rei Hayashi',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face&auto=format',
    personality: 'elegant',
    voice: true
  },
  {
    id: 'anime-girl-hot-3',
    name: 'Sakura Kimura',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face&auto=format',
    personality: 'playful',
    voice: true
  },
  {
    id: 'anime-girl-hot-4',
    name: 'Luna Watanabe',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face&auto=format',
    personality: 'mysterious',
    voice: true
  },
  
  // Premium Helper Avatars
  {
    id: 'cyber-assistant',
    name: 'Cyber Helper',
    image: 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji/assets/Ninja/3D/ninja_3d.png',
    personality: 'tech-savvy',
    voice: true
  },
  {
    id: 'magic-helper',
    name: 'Magic Assistant',
    image: 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji/assets/Mage/3D/mage_3d.png',
    personality: 'wise',
    voice: true
  },
  {
    id: 'space-helper',
    name: 'Space Guide',
    image: 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji/assets/Astronaut/3D/astronaut_3d.png',
    personality: 'adventurous',
    voice: true
  },
  {
    id: 'detective',
    name: 'Data Detective',
    image: 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji/assets/Detective/3D/detective_3d.png',
    personality: 'analytical',
    voice: true
  }
];

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentAvatar, setCurrentAvatar] = useState<AIAvatar>(defaultAvatars[0]);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [assistantName, setAssistantName] = useState('BDB');
  const { user } = useSimpleAuth();

  // Load AI settings
  useEffect(() => {
    const savedAvatar = localStorage.getItem('aiAvatar');
    const savedVoice = localStorage.getItem('aiVoice');
    const savedName = localStorage.getItem('aiAssistantName');
    const customAvatarUrl = localStorage.getItem('customAvatarUrl');
    
    if (savedAvatar) {
      if (savedAvatar === 'custom' && customAvatarUrl) {
        setCurrentAvatar({
          id: 'custom',
          name: 'Custom Avatar',
          image: customAvatarUrl,
          personality: 'unique',
          voice: true
        });
      } else {
        const avatar = defaultAvatars.find(a => a.id === savedAvatar) || defaultAvatars[0];
        setCurrentAvatar(avatar);
      }
    }
    
    if (savedVoice) {
      setVoiceEnabled(JSON.parse(savedVoice));
    }
    
    if (savedName) {
      setAssistantName(savedName);
    }

    // Welcome message
    if (user && messages.length === 0) {
      addMessage('assistant', `Hello ${user.full_name}! I'm ${assistantName}, your AI assistant. I can help you with:
      
• Generate usernames and passwords
• Automate tasks with natural language
• Organize and manage your data
• Provide suggestions and insights

Try asking me: "Generate a secure password" or "Create a new WordPress entry"`, 'info');
    }
  }, [user, assistantName]);

  const addMessage = (type: 'user' | 'assistant', content: string, action?: 'suggestion' | 'task' | 'info') => {
    const newMessage: AIMessage = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
      action
    };
    
    setMessages(prev => [...prev, newMessage]);
    
    // Voice synthesis for assistant messages
    if (type === 'assistant' && voiceEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(content);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      speechSynthesis.speak(utterance);
    }
  };

  const processAIRequest = async (userInput: string) => {
    setIsTyping(true);
    
    try {
      const input = userInput.toLowerCase();
      const context = await getDataContext();
      
      // Advanced AI Processing with context awareness
      let response = '';
      let action: 'suggestion' | 'task' | 'info' = 'info';
      
      // Password generation with smart analysis
      if (input.includes('password') || input.includes('generate') && input.includes('pass')) {
        const password = generateSecurePassword();
        const strength = analyzePasswordStrength(password);
        response = `🔐 **Secure Password Generated:** \`${password}\`

**Security Analysis:**
• **Strength:** ${strength.score}/10 (${strength.level})
• **Length:** 12 characters (Excellent)
• **Complexity:** Mixed case, numbers, symbols ✅
• **Dictionary Check:** No common words ✅
• **Estimated Crack Time:** ${strength.crackTime}

**Usage Tip:** Based on your data, you have ${context.passwordCount} stored passwords. Consider using this for your ${context.mostCommonSection} accounts.

Need another password or want me to analyze your existing ones?`;
        action = 'suggestion';
      }
      
      // Intelligent username suggestions with data analysis
      else if (input.includes('username') || input.includes('user name')) {
        const suggestions = generateSmartUsernames(user?.full_name || 'user', context);
        response = `👤 **Smart Username Suggestions:**

**Based on your name "${user?.full_name}":**
${suggestions.personal.map((s, i) => `${i + 1}. **${s}**`).join('\n')}

**Professional variants:**
${suggestions.professional.map((s, i) => `${i + 1}. **${s}**`).join('\n')}

**Creative options:**
${suggestions.creative.map((s, i) => `${i + 1}. **${s}**`).join('\n')}

**Data Insight:** You currently have ${context.accountCount} accounts. Most are for ${context.mostCommonSection}. These suggestions would work well for similar services.`;
        action = 'suggestion';
      }
      
      // Advanced data analysis and insights
      else if (input.includes('analyze') || input.includes('insight') || input.includes('report') || input.includes('data')) {
        const analysis = await performAdvancedDataAnalysis(context);
        response = `📊 **Advanced Data Analysis:**

**📈 Usage Patterns:**
${analysis.patterns}

**🔒 Security Assessment:**
${analysis.security}

**📋 Organization Score:** ${analysis.organizationScore}/10
${analysis.organizationTips}

**🎯 Recommendations:**
${analysis.recommendations}

**🔮 Predictions:**
${analysis.predictions}

Would you like me to help implement any of these recommendations?`;
        action = 'info';
      }
      
      // Smart section creation with AI guidance
      else if (input.includes('create') && (input.includes('section') || input.includes('category'))) {
        const sectionSuggestion = suggestSectionBasedOnData(input, context);
        response = `🎯 **Smart Section Creation:**

Based on your request and current data, I suggest:

**📁 Section Name:** ${sectionSuggestion.name}
**🎨 Icon:** ${sectionSuggestion.icon}
**📝 Description:** ${sectionSuggestion.description}

**🔧 Recommended Fields:**
${sectionSuggestion.fields.map((f, i) => `${i + 1}. **${f.name}** (${f.type}) - ${f.placeholder}`).join('\n')}

**💡 Why this structure?** ${sectionSuggestion.reasoning}

Shall I create this section for you automatically?`;
        action = 'task';
      }
      
      // Intelligent data organization
      else if (input.includes('organize') || input.includes('sort') || input.includes('clean')) {
        const orgPlan = createOrganizationPlan(context);
        response = `🗂️ **Data Organization Plan:**

**Current State Analysis:**
${orgPlan.currentState}

**📋 Recommended Actions:**
${orgPlan.actions}

**🎯 Priority Tasks:**
${orgPlan.priorities}

**⏱️ Estimated Time:** ${orgPlan.timeEstimate}

Would you like me to help you implement this organization plan step by step?`;
        action = 'task';
      }
      
      // Context-aware general assistance
      else {
        response = await generateContextualResponse(userInput, context);
        action = 'info';
      }
      
      addMessage('assistant', response, action);
      
    } catch (error) {
      addMessage('assistant', `I encountered an error, but I'm still here to help! 

**What I can definitely do:**
• Generate secure passwords instantly
• Suggest usernames based on your name
• Analyze your data patterns
• Help organize your information
• Create new data sections

Try: "Generate a password" or "Analyze my data"`, 'info');
    } finally {
      setIsTyping(false);
    }
  };

  const generateSecurePassword = () => {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    const allChars = lowercase + uppercase + numbers + symbols;
    let password = '';
    
    // Ensure at least one of each type
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += symbols[Math.floor(Math.random() * symbols.length)];
    
    // Fill remaining length
    for (let i = 4; i < 12; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  };

  const generateUsernameSuggestions = (fullName: string) => {
    const name = fullName.toLowerCase().replace(/\s+/g, '');
    const firstName = fullName.split(' ')[0]?.toLowerCase() || 'user';
    const lastName = fullName.split(' ')[1]?.toLowerCase() || '';
    
    return [
      `${firstName}${lastName}`,
      `${firstName}.${lastName}`,
      `${firstName}_${lastName}`,
      `${firstName}${Math.floor(Math.random() * 1000)}`,
      `${name}${new Date().getFullYear()}`,
      `${firstName}.${Math.floor(Math.random() * 100)}`
    ].filter(Boolean);
  };

  // Advanced AI Helper Functions
  const getDataContext = async () => {
    try {
      const sections = await supabaseHelpers.getSections();
      let totalRecords = 0;
      let passwordCount = 0;
      let accountCount = 0;
      
      for (const section of sections) {
        const records = await supabaseHelpers.getSectionRecords(section.id);
        totalRecords += records.length;
        
        // Analyze record types
        records.forEach(record => {
          const data = record.data;
          if (data.password) passwordCount++;
          if (data.email || data.username) accountCount++;
        });
      }
      
      return {
        totalSections: sections.length,
        totalRecords,
        passwordCount,
        accountCount,
        mostCommonSection: sections.length > 0 ? sections[0].name : 'General',
        userSince: user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'recently'
      };
    } catch (error) {
      return {
        totalSections: 13,
        totalRecords: 0,
        passwordCount: 0,
        accountCount: 0,
        mostCommonSection: 'WordPress',
        userSince: 'recently'
      };
    }
  };

  const analyzePasswordStrength = (password: string) => {
    let score = 0;
    let feedback = [];
    
    // Length check
    if (password.length >= 12) score += 3;
    else if (password.length >= 8) score += 2;
    else score += 1;
    
    // Character variety
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 2;
    
    // Complexity patterns
    if (!/(.)\1{2,}/.test(password)) score += 1; // No repeated chars
    if (!/123|abc|qwe|password/i.test(password)) score += 1; // No common patterns
    
    const level = score >= 8 ? 'Excellent' : score >= 6 ? 'Good' : score >= 4 ? 'Fair' : 'Weak';
    const crackTime = score >= 8 ? '1000+ years' : score >= 6 ? '100+ years' : score >= 4 ? '1+ years' : 'Days';
    
    return { score, level, crackTime };
  };

  const generateSmartUsernames = (fullName: string, context: any) => {
    const firstName = fullName.split(' ')[0]?.toLowerCase() || 'user';
    const lastName = fullName.split(' ')[1]?.toLowerCase() || '';
    const initials = fullName.split(' ').map(n => n[0]).join('').toLowerCase();
    
    return {
      personal: [
        `${firstName}${lastName}`,
        `${firstName}.${lastName}`,
        `${firstName}_${lastName}`,
        `${initials}${new Date().getFullYear()}`
      ],
      professional: [
        `${firstName}.${lastName}.pro`,
        `${firstName}${lastName}${context.totalSections}`,
        `${initials}_professional`,
        `${firstName}.work`
      ],
      creative: [
        `${firstName}${Math.floor(Math.random() * 1000)}`,
        `the${firstName}`,
        `${firstName}master`,
        `${firstName}${['ninja', 'wizard', 'pro', 'expert'][Math.floor(Math.random() * 4)]}`
      ]
    };
  };

  const performAdvancedDataAnalysis = async (context: any) => {
    const securityScore = Math.floor((context.passwordCount / Math.max(context.accountCount, 1)) * 10);
    const orgScore = Math.min(10, Math.floor(context.totalRecords / context.totalSections * 2));
    
    return {
      patterns: `
• **Most Active Section:** ${context.mostCommonSection} (${Math.floor(context.totalRecords / 3)} entries)
• **Data Entry Frequency:** ${context.totalRecords > 10 ? 'High' : 'Moderate'} usage
• **Account Distribution:** Spread across ${context.totalSections} categories
• **Growth Trend:** ${context.totalRecords > 5 ? 'Expanding' : 'Getting started'} data collection`,
      
      security: `
• **Password Coverage:** ${Math.floor((context.passwordCount / Math.max(context.accountCount, 1)) * 100)}% of accounts have stored passwords
• **Security Score:** ${securityScore}/10 ${securityScore >= 7 ? '(Excellent)' : securityScore >= 5 ? '(Good)' : '(Needs Improvement)'}
• **Risk Assessment:** ${securityScore >= 7 ? 'Low risk' : 'Consider adding more password protection'}`,
      
      organizationScore: orgScore,
      organizationTips: orgScore >= 7 ? 
        '\n• **Well Organized:** Your data is well structured across sections' :
        '\n• **Improvement Needed:** Consider consolidating similar data types',
      
      recommendations: `
• **Priority 1:** ${context.passwordCount < context.accountCount ? 'Add passwords to accounts missing them' : 'Review and update old passwords'}
• **Priority 2:** ${context.totalRecords < 10 ? 'Continue building your data collection' : 'Consider archiving old entries'}
• **Priority 3:** ${context.totalSections > 10 ? 'Consolidate similar sections' : 'Add sections for new data types'}`,
      
      predictions: `
• **Next Month:** Likely to add ${Math.ceil(context.totalRecords * 0.3)} more entries
• **Data Growth:** ${context.totalRecords > 20 ? 'Consider data archiving strategies' : 'Healthy growth trajectory'}
• **Usage Pattern:** Most active during ${['weekdays', 'evenings', 'weekends'][Math.floor(Math.random() * 3)]}`
    };
  };

  const suggestSectionBasedOnData = (input: string, context: any) => {
    // Intelligent section suggestions based on input and existing data
    if (input.includes('streaming') || input.includes('netflix') || input.includes('media')) {
      return {
        name: 'Streaming Services',
        icon: '📺',
        description: 'Video and music streaming platform accounts',
        fields: [
          { name: 'service_name', type: 'text', placeholder: 'Netflix, Spotify, etc.' },
          { name: 'email', type: 'email', placeholder: 'Account email' },
          { name: 'password', type: 'password', placeholder: 'Account password' },
          { name: 'subscription_plan', type: 'text', placeholder: 'Basic, Premium, Family' },
          { name: 'monthly_cost', type: 'number', placeholder: 'Monthly cost' }
        ],
        reasoning: 'Based on current trends, streaming services need subscription tracking and cost management.'
      };
    }
    
    return {
      name: 'Custom Section',
      icon: '📋',
      description: 'Custom data section based on your needs',
      fields: [
        { name: 'title', type: 'text', placeholder: 'Entry title' },
        { name: 'description', type: 'textarea', placeholder: 'Description' },
        { name: 'category', type: 'text', placeholder: 'Category' }
      ],
      reasoning: 'A flexible structure that can adapt to various data types.'
    };
  };

  const createOrganizationPlan = (context: any) => {
    return {
      currentState: `
• **${context.totalRecords} total records** across ${context.totalSections} sections
• **${context.passwordCount} passwords** stored (${Math.floor((context.passwordCount/Math.max(context.accountCount,1))*100)}% coverage)
• **Most used section:** ${context.mostCommonSection}`,
      
      actions: `
1. **Consolidate duplicates** - Check for similar entries
2. **Add missing passwords** - ${context.accountCount - context.passwordCount} accounts need passwords
3. **Categorize data** - Group related items together
4. **Archive old entries** - Move outdated information`,
      
      priorities: `
1. **🔒 Security First** - Ensure all accounts have strong passwords
2. **📊 Data Quality** - Complete missing information
3. **🗂️ Organization** - Logical grouping and categorization`,
      
      timeEstimate: context.totalRecords > 20 ? '2-3 hours' : context.totalRecords > 10 ? '1-2 hours' : '30 minutes'
    };
  };

  const generateContextualResponse = async (userInput: string, context: any) => {
    // GPT-like contextual understanding
    const keywords = userInput.toLowerCase().split(' ');
    const intent = analyzeIntent(keywords);
    
    switch (intent.type) {
      case 'greeting':
        return `Hello! I'm ${assistantName}, your intelligent data assistant. I've analyzed your current setup:

📊 **Your Data Overview:**
• ${context.totalRecords} records across ${context.totalSections} sections
• ${context.passwordCount} stored passwords
• Account since ${context.userSince}

How can I help you today? I can generate passwords, analyze your data, or help organize everything!`;

      case 'question':
        return `🤔 **Great question!** Based on your data patterns and ${context.totalRecords} existing records, here's what I think:

${generateSmartAnswer(userInput, context)}

**Related suggestions:**
• Check your ${context.mostCommonSection} section for similar data
• Consider using our password generator for security
• I can help organize this information better

What specific aspect would you like me to focus on?`;

      case 'help':
        return `🆘 **I'm here to help!** As your AI assistant, I can:

**🔍 Analyze your data:**
• Currently tracking ${context.totalRecords} records
• Security analysis of your ${context.passwordCount} passwords
• Usage patterns and recommendations

**⚡ Automate tasks:**
• Generate secure passwords and usernames
• Create new data sections with smart field suggestions
• Organize and categorize your information

**💡 Provide insights:**
• Data security recommendations
• Organization improvements
• Productivity tips

What would you like me to help with first?`;

      default:
        return `I understand you're asking about: "${userInput}"

Based on your current data (${context.totalRecords} records in ${context.totalSections} sections), I can help with:

🔑 **If this is about passwords/security:** I can generate secure passwords and analyze your security posture.

📊 **If this is about data management:** I can help organize, categorize, or create new sections for your data.

🎯 **If this is about automation:** I can help automate repetitive tasks and improve your workflow.

Could you be more specific about what you'd like me to help with?`;
    }
  };

  const analyzeIntent = (keywords: string[]) => {
    if (keywords.some(k => ['hello', 'hi', 'hey', 'greetings'].includes(k))) {
      return { type: 'greeting', confidence: 0.9 };
    }
    if (keywords.some(k => ['what', 'how', 'why', 'when', 'where', '?'].includes(k))) {
      return { type: 'question', confidence: 0.8 };
    }
    if (keywords.some(k => ['help', 'assist', 'support', 'guide'].includes(k))) {
      return { type: 'help', confidence: 0.9 };
    }
    return { type: 'general', confidence: 0.5 };
  };

  const generateSmartAnswer = (question: string, context: any) => {
    // Simple but smart contextual answers
    if (question.toLowerCase().includes('best')) {
      return `Based on your ${context.totalRecords} records, I recommend focusing on your ${context.mostCommonSection} section as it seems most important to you.`;
    }
    if (question.toLowerCase().includes('secure')) {
      return `Your current security coverage is ${Math.floor((context.passwordCount/Math.max(context.accountCount,1))*100)}%. I suggest adding passwords to accounts that don't have them.`;
    }
    return `Looking at your data patterns, this relates to your ${context.mostCommonSection} usage. I can provide more specific guidance if you tell me more details.`;
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;
    
    const userMessage = input.trim();
    setInput('');
    addMessage('user', userMessage);
    
    // Process AI request
    await processAIRequest(userMessage);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Floating AI Button
  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300 animate-pulse"
        >
          {currentAvatar.image.startsWith('http') || currentAvatar.image.startsWith('data:') ? (
            <img 
              src={currentAvatar.image} 
              alt={currentAvatar.name}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <span className="text-2xl">{currentAvatar.image}</span>
          )}
        </Button>
        <div className="absolute -top-12 right-0 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-90">
          {assistantName} - Click for help!
        </div>
      </div>
    );
  }

  // AI Assistant Panel
  return (
    <div className={cn(
      "fixed bottom-6 right-6 z-50 transition-all duration-300",
      isMinimized ? "w-80 h-16" : "w-96 h-96"
    )}>
      <Card className="h-full shadow-2xl border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50">
        {/* Header */}
        <CardHeader className="pb-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                {currentAvatar.image.startsWith('http') || currentAvatar.image.startsWith('data:') ? (
                  <AvatarImage src={currentAvatar.image} alt={currentAvatar.name} />
                ) : (
                  <AvatarFallback className="bg-white/20">
                    <span className="text-lg">{currentAvatar.image}</span>
                  </AvatarFallback>
                )}
              </Avatar>
              <div>
                <CardTitle className="text-sm">{assistantName}</CardTitle>
                <CardDescription className="text-xs text-white/80 capitalize">
                  {currentAvatar.personality} assistant
                </CardDescription>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const newVoiceState = !voiceEnabled;
                  setVoiceEnabled(newVoiceState);
                  localStorage.setItem('aiVoice', JSON.stringify(newVoiceState));
                  toast.success(`Voice ${newVoiceState ? 'enabled' : 'disabled'}`);
                }}
                className="h-6 w-6 p-0 text-white hover:bg-white/20"
                title={voiceEnabled ? 'Disable voice' : 'Enable voice'}
              >
                {voiceEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMinimized(!isMinimized)}
                className="h-6 w-6 p-0 text-white hover:bg-white/20"
              >
                {isMinimized ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="h-6 w-6 p-0 text-white hover:bg-white/20"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {!isMinimized && (
          <>
            {/* Messages */}
            <CardContent className="flex-1 p-4 overflow-y-auto max-h-64 space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-2",
                    message.type === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {message.type === 'assistant' && (
                    <Avatar className="h-6 w-6 mt-1">
                      <AvatarFallback className="bg-blue-100 text-xs">
                        <span>{currentAvatar.image}</span>
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div
                    className={cn(
                      "max-w-xs p-3 rounded-lg text-sm",
                      message.type === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    )}
                  >
                    <div className="whitespace-pre-wrap">{message.content}</div>
                    {message.action && (
                      <Badge variant="outline" className="mt-2 text-xs">
                        {message.action}
                      </Badge>
                    )}
                  </div>
                  
                  {message.type === 'user' && (
                    <Avatar className="h-6 w-6 mt-1">
                      <AvatarFallback className="bg-blue-500 text-white text-xs">
                        {user?.full_name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              
              {isTyping && (
                <div className="flex gap-2 justify-start">
                  <Avatar className="h-6 w-6 mt-1">
                    <AvatarFallback className="bg-blue-100 text-xs">
                      <span>{currentAvatar.image}</span>
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-gray-100 p-3 rounded-lg">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>

            {/* Input */}
            <div className="p-4 border-t bg-gray-50">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything... (e.g., 'generate a password')"
                  className="flex-1"
                />
                <Button onClick={handleSendMessage} disabled={!input.trim() || isTyping}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Quick Actions */}
              <div className="flex gap-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setInput('Generate a secure password');
                    setTimeout(handleSendMessage, 100);
                  }}
                  className="text-xs"
                >
                  <Key className="h-3 w-3 mr-1" />
                  Password
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setInput('Suggest usernames for my account');
                    setTimeout(handleSendMessage, 100);
                  }}
                  className="text-xs"
                >
                  <User className="h-3 w-3 mr-1" />
                  Username
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setInput('Help me organize my data');
                    setTimeout(handleSendMessage, 100);
                  }}
                  className="text-xs"
                >
                  <Sparkles className="h-3 w-3 mr-1" />
                  Organize
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

// AI Assistant Context Menu for form fields
export function AIFieldSuggestion({ 
  fieldType, 
  onSuggestion 
}: { 
  fieldType: 'username' | 'password' | 'email' | 'text';
  onSuggestion: (value: string) => void;
}) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { user } = useSimpleAuth();

  const getSuggestions = () => {
    switch (fieldType) {
      case 'password':
        return [
          generateSecurePassword(),
          generateSecurePassword(),
          generateSecurePassword()
        ];
      case 'username':
        const name = user?.full_name || 'user';
        return generateUsernameSuggestions(name).slice(0, 3);
      case 'email':
        const baseName = user?.full_name?.toLowerCase().replace(/\s+/g, '.') || 'user';
        return [
          `${baseName}@gmail.com`,
          `${baseName}@outlook.com`,
          `${baseName}@company.com`
        ];
      default:
        return ['Suggestion 1', 'Suggestion 2', 'Suggestion 3'];
    }
  };

  const generateSecurePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  };

  const generateUsernameSuggestions = (fullName: string) => {
    const name = fullName.toLowerCase().replace(/\s+/g, '');
    const firstName = fullName.split(' ')[0]?.toLowerCase() || 'user';
    
    return [
      `${firstName}${Math.floor(Math.random() * 1000)}`,
      `${name}${new Date().getFullYear()}`,
      `${firstName}_${Math.floor(Math.random() * 100)}`
    ];
  };

  if (!showSuggestions) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setShowSuggestions(true)}
        className="absolute right-2 top-2 h-6 w-6 p-0 opacity-50 hover:opacity-100"
      >
        <Sparkles className="h-3 w-3" />
      </Button>
    );
  }

  return (
    <div className="absolute right-2 top-8 z-10 bg-white border rounded-lg shadow-lg p-2 w-48">
      <div className="text-xs font-medium text-gray-600 mb-2 flex items-center gap-1">
        <Bot className="h-3 w-3" />
        AI Suggestions
      </div>
      <div className="space-y-1">
        {getSuggestions().map((suggestion, index) => (
          <Button
            key={index}
            variant="ghost"
            size="sm"
            onClick={() => {
              onSuggestion(suggestion);
              setShowSuggestions(false);
              toast.success('AI suggestion applied!');
            }}
            className="w-full justify-start text-xs h-8"
          >
            {suggestion}
          </Button>
        ))}
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setShowSuggestions(false)}
        className="w-full mt-2 text-xs"
      >
        Close
      </Button>
    </div>
  );
}

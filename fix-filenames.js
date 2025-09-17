import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Files that should have their .txt extension removed
const filesToFix = [
  // Root level files
  'components.json.txt',
  'eslint.config.js.txt',
  'README.md.txt',
  
  // Public files
  'public/favicon.svg.txt',
  'public/robots.txt.txt',
  
  // BDB Config
  'BDB Config/config.yaml.txt',
  
  // Source files
  'src/App.css.txt',
  'src/App.tsx.txt',
  'src/index.css.txt',
  'src/index.html.txt',
  'src/main.tsx.txt',
  'src/pnpm-lock.yaml.txt',
  'src/postcss.config.js.txt',
  'src/tailwind.config.ts.txt',
  'src/template_config.json.txt',
  'src/todo.md.txt',
  'src/tsconfig.app.json.txt',
  'src/tsconfig.json.txt',
  'src/tsconfig.node.json.txt',
  'src/vite-env.d.ts.txt',
  'src/vite.config.ts.txt',
  
  // Components
  'src/components/auth/LoginForm.tsx.txt',
  'src/components/layout/Header.tsx.txt',
  'src/components/layout/Sidebar.tsx.txt',
  'src/components/users/UserManagement.tsx.txt',
  
  // UI Components
  'src/components/ui/accordion.tsx.txt',
  'src/components/ui/alert-dialog.tsx.txt',
  'src/components/ui/alert.tsx.txt',
  'src/components/ui/aspect-ratio.tsx.txt',
  'src/components/ui/avatar.tsx.txt',
  'src/components/ui/badge.tsx.txt',
  'src/components/ui/breadcrumb.tsx.txt',
  'src/components/ui/button.tsx.txt',
  'src/components/ui/calendar.tsx.txt',
  'src/components/ui/card.tsx.txt',
  'src/components/ui/carousel.tsx.txt',
  'src/components/ui/chart.tsx.txt',
  'src/components/ui/checkbox.tsx.txt',
  'src/components/ui/collapsible.tsx.txt',
  'src/components/ui/command.tsx.txt',
  'src/components/ui/context-menu.tsx.txt',
  'src/components/ui/DataTable.tsx.txt',
  'src/components/ui/dialog.tsx.txt',
  'src/components/ui/drawer.tsx.txt',
  'src/components/ui/dropdown-menu.tsx.txt',
  'src/components/ui/FileUpload.tsx.txt',
  'src/components/ui/FileViewer.tsx.txt',
  'src/components/ui/form.tsx.txt',
  'src/components/ui/hover-card.tsx.txt',
  'src/components/ui/input-otp.tsx.txt',
  'src/components/ui/input.tsx.txt',
  'src/components/ui/label.tsx.txt',
  'src/components/ui/menubar.tsx.txt',
  'src/components/ui/navigation-menu.tsx.txt',
  'src/components/ui/pagination.tsx.txt',
  'src/components/ui/popover.tsx.txt',
  'src/components/ui/progress.tsx.txt',
  'src/components/ui/radio-group.tsx.txt',
  'src/components/ui/resizable.tsx.txt',
  'src/components/ui/scroll-area.tsx.txt',
  'src/components/ui/select.tsx.txt',
  'src/components/ui/separator.tsx.txt',
  'src/components/ui/sheet.tsx.txt',
  'src/components/ui/sidebar.tsx.txt',
  'src/components/ui/skeleton.tsx.txt',
  'src/components/ui/slider.tsx.txt',
  'src/components/ui/sonner.tsx.txt',
  'src/components/ui/switch.tsx.txt',
  'src/components/ui/table.tsx.txt',
  'src/components/ui/tabs.tsx.txt',
  'src/components/ui/textarea.tsx.txt',
  'src/components/ui/toast.tsx.txt',
  'src/components/ui/toaster.tsx.txt',
  'src/components/ui/toggle-group.tsx.txt',
  'src/components/ui/toggle.tsx.txt',
  'src/components/ui/tooltip.tsx.txt',
  'src/components/ui/use-toast.ts.txt',
  
  // Hooks
  'src/hooks/use-mobile.tsx.txt',
  'src/hooks/use-toast.ts.txt',
  'src/hooks/usePermissions.ts.txt',
  
  // Lib
  'src/lib/supabase.ts.txt',
  'src/lib/utils.ts.txt',
  
  // Pages
  'src/pages/Dashboard.tsx.txt',
  'src/pages/Index.tsx.txt',
  'src/pages/NotFound.tsx.txt',
  
  // Types
  'src/types/database.ts.txt',
];

// Files that should be removed (duplicates)
const filesToRemove = [
  'src/hooks/useAuth.ts.txt', // Keep useAuth.ts
  'src/lib/supabase.ts.txt', // Keep appwrite.ts
  'README.md.txt', // Keep README.md
];

console.log('Fixing file names...');

// Remove .txt extension from files
filesToFix.forEach(filePath => {
  const fullPath = path.join(__dirname, filePath);
  const newPath = fullPath.replace('.txt', '');
  
  if (fs.existsSync(fullPath)) {
    try {
      fs.renameSync(fullPath, newPath);
      console.log(`✓ Fixed: ${filePath} -> ${filePath.replace('.txt', '')}`);
    } catch (error) {
      console.error(`✗ Error fixing ${filePath}:`, error.message);
    }
  } else {
    console.log(`⚠ File not found: ${filePath}`);
  }
});

// Remove duplicate files
filesToRemove.forEach(filePath => {
  const fullPath = path.join(__dirname, filePath);
  
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
      console.log(`✓ Removed duplicate: ${filePath}`);
    } catch (error) {
      console.error(`✗ Error removing ${filePath}:`, error.message);
    }
  }
});

console.log('\nFile name fixing completed!');

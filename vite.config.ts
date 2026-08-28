
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import legacy from '@vitejs/plugin-legacy';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
  // 1. Load Standard Environment (Project Root)
  const env = loadEnv(mode, path.resolve(), '');

  // 2. Load External Environment (User Profile or ENV_PATH)
  // Priority: ENV_PATH > Home Directory Default
  let externalEnvPath = process.env.ENV_PATH;
  
  if (!externalEnvPath) {
      const homeDir = os.homedir();
      externalEnvPath = path.join(homeDir, '.msa-control-plane', '.env');
  }
  
  if (externalEnvPath && fs.existsSync(externalEnvPath)) {
    console.log(`[Vite] Loading external config from: ${externalEnvPath}`);
    const externalConfig = dotenv.parse(fs.readFileSync(externalEnvPath));
    
    // Merge into process.env so Vite can pick up VITE_ prefixed vars
    for (const k in externalConfig) {
      process.env[k] = externalConfig[k];
    }
  }

  // 3. SSL Configuration
  const certPath = path.resolve(os.homedir(), '.office-addin-dev-certs/localhost.crt');
  const keyPath = path.resolve(os.homedir(), '.office-addin-dev-certs/localhost.key');

  let httpsConfig;

  try {
    if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
      console.log("✅ Loading SSL Certs from:", certPath);
      httpsConfig = {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      };
    } else {
      console.warn("⚠️ Office Add-in SSL certificates not found in", os.homedir());
      console.warn("⚠️ Run 'npm run certs' to generate them.");
      httpsConfig = false;
    }
  } catch (e) {
    console.error("SSL Configuration Error:", e);
    httpsConfig = false;
  }

  // SHARED CONFIG
  const isProduction = process.env.NODE_ENV === 'production' || !!process.env.WEBSITE_SITE_NAME;
  





  

  const sharedPort = parseInt(process.env.PORT || "3000"); 
  const host = "0.0.0.0";
  

  
  const commonProxy = {
    '/api': {
      target: isProduction ? `http://127.0.0.1:${process.env.PORT || 8080}` : 'http://127.0.0.1:3000', 
      changeOrigin: true,
      secure: false,
    }
  };

  const securityHeaders = {
    'Cache-Control': 'private, no-cache, no-store',
    'Pragma': 'no-cache',
    'Expires': '-1'
  };

  return {
    plugins: [
      react(),
      legacy({
        targets: ['ie >= 11'],
        additionalLegacyPolyfills: ['regenerator-runtime/runtime']
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    // Explicitly define env vars to ensure availability in client
    define: {
      'process.env.VITE_LAZARUS_TOKEN': JSON.stringify(env.VITE_LAZARUS_TOKEN || process.env.VITE_LAZARUS_TOKEN),
      'import.meta.env.VITE_LAZARUS_TOKEN': JSON.stringify(env.VITE_LAZARUS_TOKEN || process.env.VITE_LAZARUS_TOKEN),
      'import.meta.env.VITE_API_KEY': JSON.stringify(
        env.VITE_API_KEY || 
        env.GEMINI_API_KEY || 
        env.API_KEY || 
        process.env.VITE_API_KEY || 
        process.env.GEMINI_API_KEY || 
        process.env.API_KEY || 
        (externalEnvPath && fs.existsSync(externalEnvPath) ? dotenv.parse(fs.readFileSync(externalEnvPath)).API_KEY : undefined)
      ),
    },
    
    server: {
      host: host, 
      port: sharedPort,    
      strictPort: true, 
      https: httpsConfig,
      cors: true,
      headers: securityHeaders,
      hmr: {
        host: host,
        port: sharedPort,
        clientPort: sharedPort,
        protocol: 'ws' 
      },
      proxy: commonProxy,
      watch: {
        ignored: ['**/*.crdownload', '**/Unconfirmed*', '**/*.tmp', '**/_temp_*/**']
      }
    },

    preview: {
      host: host,
      port: sharedPort,    
      strictPort: true,
      https: httpsConfig,
      cors: true,
      headers: securityHeaders,
      proxy: commonProxy
    },

    optimizeDeps: {
        exclude: ['@github/copilot-sdk']
    },

    build: {
      outDir: 'dist',
      emptyOutDir: false, // CHANGED: Prevent wiping the SDK that the user manually moved here
      sourcemap: false,
      minify: false, // Disable minification to preserve function names for manifest validation
      rollupOptions: {
          input: {
              main: path.resolve(__dirname, 'index.html'),
              commands: path.resolve(__dirname, 'public/commands.html')
          },
          output: {
              manualChunks: {
                  vendor: ['react', 'react-dom', 'lucide-react'],
                  office: ['xlsx', 'mammoth', 'jszip'],
                  genai: ['@google/genai']
              }
          }
      }
    },
  };
});

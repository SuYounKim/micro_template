const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const { CleanWebpackPlugin } = require("clean-webpack-plugin");
const ModuleFederationPlugin = require("webpack/lib/container/ModuleFederationPlugin");
const pkg = require('./package.json');

module.exports = {
  mode: 'development',
  
  entry: {
    riverAnalysis: './src/index.tsx'
  },
  
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',
    publicPath: 'http://localhost:3001/',
    clean: true
  },

  devServer: {
    port: 3001,
    host: 'localhost',
    hot: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization, token, account'
    },
    historyApiFallback: true,
    proxy: {
      '/dtapi': {
        target: 'http://106.245.249.226:16000/',
        changeOrigin: true,
        secure: false,
        pathRewrite: {
          '^/dtapi': '/dtapi',
        },
        logLevel: 'debug',
        onError: (err, req, res) => {
          console.log('Proxy error for /dtapi:', err.message);
          console.log('Proxy error details:', err);
        },
        onProxyReq: (proxyReq, req, res) => {
          console.log('Proxy request to /dtapi:', req.method, req.url);
          // CORS 헤더 추가
          proxyReq.setHeader('Access-Control-Allow-Origin', '*');
          proxyReq.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
          proxyReq.setHeader('Access-Control-Allow-Headers', 'X-Requested-With, content-type, Authorization, token, account');
        },
        onProxyRes: (proxyRes, req, res) => {
          console.log('Proxy response from /dtapi:', proxyRes.statusCode, req.url);
          // CORS 헤더 추가
          proxyRes.headers['Access-Control-Allow-Origin'] = '*';
          proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
          proxyRes.headers['Access-Control-Allow-Headers'] = 'X-Requested-With, content-type, Authorization, token, account';
        }
      },
      '/server': {
        target: 'http://106.245.249.226:16000/',
        changeOrigin: true,
        pathRewrite: {
          '^/server/': '/korea-admin-1.0.0/'
        },
        secure: false,
        logLevel: 'debug',
        onError: (err, req, res) => {
          console.log('Proxy error for /server:', err.message);
          console.log('Proxy error details:', err);
        },
        onProxyReq: (proxyReq, req, res) => {
          console.log('Proxy request to /server:', req.method, req.url);
          // CORS 헤더 추가
          proxyReq.setHeader('Access-Control-Allow-Origin', '*');
          proxyReq.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
          proxyReq.setHeader('Access-Control-Allow-Headers', 'X-Requested-With, content-type, Authorization, token, account');
        },
        onProxyRes: (proxyRes, req, res) => {
          console.log('Proxy response from /server:', proxyRes.statusCode, req.url);
          // CORS 헤더 추가
          proxyRes.headers['Access-Control-Allow-Origin'] = '*';
          proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
          proxyRes.headers['Access-Control-Allow-Headers'] = 'X-Requested-With, content-type, Authorization, token, account';
        }
      },
      '/api': {
        target: 'http://localhost:8087',
        changeOrigin: true,
        secure: false,
        logLevel: 'debug'
      }
    }
  },

  resolve: {
    extensions: ['.tsx', '.ts', '.js', '.jsx'],
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },

  plugins: [
    new ModuleFederationPlugin({
      name: 'riverAnalysis',
      library: { type: 'var', name: 'riverAnalysis' },
      filename: 'remoteEntry.js',
      exposes: {
        './RiverAnalysis': './src/bootstrap'
      },
      shared: {  // 배열이 아닌 객체 형태로 변경
        react: { 
          singleton: true, 
          requiredVersion: pkg.dependencies.react,
          eager: true
        },
        'react-dom': { 
          singleton: true,
          requiredVersion: pkg.dependencies['react-dom'],
          eager: true
        },
        antd: { 
          singleton: true,
          requiredVersion: pkg.dependencies.antd
        },
        mobx: { 
          singleton: true,
          requiredVersion: pkg.dependencies.mobx
        },
        'mobx-react': { 
          singleton: true,
          requiredVersion: pkg.dependencies['mobx-react']
        }
      }
    }),
    
    new HtmlWebpackPlugin({
      template: './src/index.html',
      filename: 'index.html'
    }),

    new MiniCssExtractPlugin({
      filename: '[name].css'
    })
  ],

  module: {
    rules: [
      {
        test: /\.(ts|tsx)$/,
        exclude: /node_modules/,
        use: 'babel-loader'
      },
      {
        test: /\.(css|less)$/,
        use: [
          MiniCssExtractPlugin.loader,
          {
            loader: 'css-loader',
            options: {
              modules: {
                localIdentName: 'riverAnalysis-[name]-[local]-[hash:base64:5]'
              }
            }
          },
          {
            loader: 'less-loader',
            options: {
              lessOptions: {
                javascriptEnabled: true
              }
            }
          }
        ]
      },
      {
        test: /\.(png|jpg|gif|jpeg|svg|eot|ttf|woff|woff2)$/,
        type: 'asset/resource'
      }
    ]
  }
};
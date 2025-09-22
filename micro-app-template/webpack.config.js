const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const { CleanWebpackPlugin } = require("clean-webpack-plugin");
const ModuleFederationPlugin = require("webpack/lib/container/ModuleFederationPlugin");
const pkg = require('./package.json');

module.exports = {
  mode: 'development',
  
  entry: {
    test1: './src/index.tsx'
  },
  
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'test1.js',
    publicPath: 'http://localhost:3002/',
    clean: true
  },

  devServer: {
    port: 3002,
    host: 'localhost',
    hot: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization, token, account'
    },
    historyApiFallback: true,
    proxy: {
      // API 프록시 설정 - 필요에 따라 수정
      '/api': {
        target: 'http://localhost:8080',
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
      name: 'test1',
      library: { type: 'var', name: 'test1' },
      filename: 'remoteEntry.js',
      exposes: {
        './Test1': './src/bootstrap'
      },
      shared: {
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
        'react-redux': { 
          singleton: true,
          requiredVersion: pkg.dependencies['react-redux']
        },
        redux: { 
          singleton: true,
          requiredVersion: pkg.dependencies.redux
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
                localIdentName: 'test1-[name]-[local]-[hash:base64:5]'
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

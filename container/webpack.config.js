const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const path = require('path');

const isProduction = process.env.NODE_ENV === 'production';
const baseUrl = isProduction ? 'https://micro-frontend-system.vercel.app' : 'http://localhost';

module.exports = {
  mode: isProduction ? 'production' : 'development',
  entry: './src/index.js',
  devServer: {
    port: 3004,
    historyApiFallback: true,
    hot: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },
  resolve: {
    extensions: ['.js', '.jsx'],
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-react'],
          },
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  plugins: [
    new ModuleFederationPlugin({
      name: 'container',
      filename: 'remoteEntry.js',
      exposes: {
        './App': './src/App.jsx',
      },
      remotes: isProduction ? {
        products: 'products@https://micro-frontend-products.vercel.app/remoteEntry.js',
        profile: 'profile@https://micro-frontend-profile.vercel.app/remoteEntry.js',
        dashboard: 'dashboard@https://micro-frontend-dashboard.vercel.app/remoteEntry.js',
      } : {
        products: 'products@http://localhost:3002/remoteEntry.js',
        profile: 'profile@http://localhost:3003/remoteEntry.js',
        dashboard: 'dashboard@http://localhost:4003/remoteEntry.js',
      },
      shared: {
        react: {
          singleton: true,
          eager: true,
          requiredVersion: '^18.0.0',
        },
        'react-dom': {
          singleton: true,
          eager: true,
          requiredVersion: '^18.0.0',
        },
        'react-router-dom': {
          singleton: true,
          eager: true,
          requiredVersion: '^6.0.0',
        },
      },
    }),
    new HtmlWebpackPlugin({
      template: './public/index.html',
    }),
  ],
};
---
title: 'Using Sub Resource Integrity to secure web applications'
description: 'To use Subresource Integrity, set the script tag''s integrity attribute to sha384- plus the file''s hash and add crossorigin. Browsers then block a changed file.'
pubDate: 'Jul 08, 2021'
updatedDate: 'Jan 01, 2027'
pubTime: '2021-07-08T17:31:14Z'
updatedTime: '2027-01-02T02:27:06Z'
heroImage: './hero.jpeg'
author: 'Saransh Kataria'
categories: ["Web Development"]
categoryHierarchy: ["Development","Web Development"]
categoryPaths: ["development/web-development"]
tags: [{ name: "security", slug: "security" }]
---

Sub Resource Integrity (SRI) is a security feature that can be used to validate that the resources that the browser is fetching have not been manipulated.

But why do you need it? Remember that script tag that you keep throwing at random places in your code? What if someone got access to the CDN/third-party server where it was hosted and modified the JavaScript being served? It would be a serious security breach that can cause a lot of issues.

Sub Resource Integrity allows providing a hash of the file which must match when the browser fetches the file.

## How to use Sub Resource Integrity

As mentioned before, a hash needs to be added to the script tag. The browser then checks if the script file that gets downloaded has the same hash or not.

```javascript
<script src="https://example.com/example-framework.js"
        integrity="sha384-oqVuAfXRKap7fdgcCY5uykM6+R9GqQ8K/uxy9rx7HNQlGYl1kPzQho1wx4JwY8wC"
        crossorigin="anonymous"></script>
```

Integrity is a base64-encoded cryptographic hash that can be generated (more on this below). It is also important to know that crossorigin needs to be enabled on the vendor server.

If the script or stylesheet does not match the associated integrity value, the browser will not execute the file/ render the stylesheet. The browser throws a network error instead.

This avoids tampering of the file and man in the middle attacks. But it is the developer’s responsibility to ensure that the file is free of other vulnerabilities.

## Generating SRI

Sub Resource Integrity can be generated using OpenSSL. The file’s contents need to be passed to the OpenSSL command as an input and a digest needs to be created using sha384. The digest then needs to be passed to another OpenSSL command to base64 encode it. To do it in a single command:

```bash
cat example-framework.js | openssl dgst -sha384 -binary | openssl base64 -A
```

The value of the integrity attribute is `sha384-` followed by this output. Do not leave out the prefix: without it, the browser only shows an error in the console, and executes the file even if it has been modified.

Or there are [online tools](https://www.srihash.org/) available to do so as well.

## SRI and Webpack

As with all things Webpack, there is a plugin to generate Sub Resource Integrity tags automatically. Since we avoid adding tags manually when using Webpack any way, this plugin becomes useful in handling the hash generation process.

Install the plugin. It works together with html-webpack-plugin, which adds the script tags to our HTML, so we need that one as well:

```bash
npm install webpack-subresource-integrity html-webpack-plugin --save-dev
```

or

```bash
yarn add --dev webpack-subresource-integrity html-webpack-plugin
```

In the webpack.config.js file, add:

```javascript
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { SubresourceIntegrityPlugin } = require('webpack-subresource-integrity');

module.exports = {
  output: {
    crossOriginLoading: 'anonymous',
  },
  plugins: [
    new HtmlWebpackPlugin(),
    new SubresourceIntegrityPlugin(),
  ],
};
```

## Browser Support

All major browsers (no, IE is not included in that list) support SRI. It does not break in IE though, so it is definitely a must-have tool to avoid security risks.

![MDN's browser compatibility table for the integrity attribute. Chrome 45, Edge 17, Firefox 43, Opera and Safari 11.1 support it, and so do most mobile browsers. Internet Explorer does not](./image.png)

And that is all you need to know about Sub Resource Integrity and how to use it\!

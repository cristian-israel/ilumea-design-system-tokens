import { execSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'

export type IlumeaBuildInfo = {
  version: string
  buildId: string
  builtAt: string
}

export type IlumeaAppVersionPluginOptions = {
  /** Versão semântica da aplicação. Se omitida, lê do `package.json` da raiz do app. */
  version?: string
  /** Identificador único da build. Se omitido, usa `APP_BUILD_ID`, `git rev-parse HEAD` ou timestamp. */
  buildId?: string
  /** Nome do arquivo JSON emitido na raiz do bundle (padrão: `version.json`). */
  fileName?: string
}

function readPackageVersion(rootDir: string): string {
  try {
    const raw = readFileSync(resolve(rootDir, 'package.json'), 'utf-8')
    const parsed = JSON.parse(raw) as { version?: unknown }
    if (typeof parsed.version === 'string' && parsed.version.trim().length > 0) {
      return parsed.version.trim()
    }
  } catch {
    // Fallback silencioso quando package.json não está acessível
  }
  return '0.1.0'
}

function resolveGitBuildId(rootDir: string): string {
  const envId = process.env.APP_BUILD_ID?.trim()
  if (envId) return envId

  try {
    const sha = execSync('git rev-parse HEAD', {
      cwd: rootDir,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    if (sha) return sha
  } catch {
    // Sem repositório git no contexto (ex.: build isolado em container sem .git)
  }

  return Date.now().toString()
}

function serializeForInlineScript(data: IlumeaBuildInfo): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

function createVersionMiddleware(fileName: string, getInfo: () => IlumeaBuildInfo) {
  const targetPath = `/${fileName.replace(/^\/+/, '')}`

  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const method = req.method?.toUpperCase()
    const pathname = req.url?.split('?')[0]

    if ((method !== 'GET' && method !== 'HEAD') || pathname !== targetPath) {
      next()
      return
    }

    const info = getInfo()
    const etag = `"${info.buildId}"`
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('ETag', etag)

    if (req.headers['if-none-match'] === etag) {
      res.statusCode = 304
      res.end()
      return
    }

    res.statusCode = 200
    if (method === 'HEAD') {
      res.end()
      return
    }

    res.end(JSON.stringify(info))
  }
}

/**
 * Plugin Vite oficial do `@cristian-israel/ilumea_app_kit/vite`.
 *
 * - Injeta `window.__ILUMEA_BUILD_INFO__` no `<head>` do `index.html`
 * - Define `__APP_VERSION__` e `__APP_BUILD_ID__` para consumo opcional pela aplicação
 * - Responde `GET /version.json` com suporte a `ETag` (`304 Not Modified`) em dev e preview
 * - Emite `<outDir>/version.json` ao finalizar o build de produção
 */
export function ilumeaAppVersionPlugin(options: IlumeaAppVersionPluginOptions = {}): Plugin {
  const fileName = (options.fileName ?? 'version.json').replace(/^\/+/, '')
  let outDir = 'dist'
  let buildInfo: IlumeaBuildInfo = {
    version: options.version?.trim() || '0.1.0',
    buildId: options.buildId?.trim() || process.env.APP_BUILD_ID?.trim() || Date.now().toString(),
    builtAt: new Date().toISOString(),
  }

  return {
    name: 'ilumea-app-version',
    config(userConfig) {
      const rootDir = resolve(userConfig.root ?? process.cwd())
      buildInfo = {
        version: options.version?.trim() || readPackageVersion(rootDir),
        buildId: options.buildId?.trim() || resolveGitBuildId(rootDir),
        builtAt: new Date().toISOString(),
      }

      return {
        define: {
          __APP_VERSION__: JSON.stringify(buildInfo.version),
          __APP_BUILD_ID__: JSON.stringify(buildInfo.buildId),
        },
      }
    },
    configResolved(resolvedConfig) {
      outDir = resolve(resolvedConfig.root, resolvedConfig.build.outDir)
    },
    transformIndexHtml() {
      return [
        {
          tag: 'script',
          attrs: { id: 'ilumea-build-info' },
          children: `window.__ILUMEA_BUILD_INFO__=${serializeForInlineScript(buildInfo)};`,
          injectTo: 'head-prepend',
        },
      ]
    },
    configureServer(server) {
      server.middlewares.use(createVersionMiddleware(fileName, () => buildInfo))
    },
    configurePreviewServer(server) {
      server.middlewares.use(createVersionMiddleware(fileName, () => buildInfo))
    },
    closeBundle() {
      mkdirSync(outDir, { recursive: true })
      writeFileSync(resolve(outDir, fileName), JSON.stringify(buildInfo))
    },
  }
}


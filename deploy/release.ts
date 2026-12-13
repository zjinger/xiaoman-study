import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { version } from 'node:process'

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const commit = git('rev-parse', 'HEAD')
const id = 'v' + pkg.version + '-' + commit.slice(0, 12)
const archive = 'xiaoman-study-' + id + '.tar.gz'
const file = 'releases/' + archive
function checkSource() {
  if (git('status', '--porcelain') || git('rev-parse', 'HEAD') !== commit) {
    throw new Error('发布前请提交源码变更，并确保构建期间工作区不变。')
  }
}
checkSource()
if (existsSync(file)) throw new Error('发布包已存在，请复用 ' + file)
execFileSync('npm', ['test'], { stdio: 'inherit' })
checkSource()
const manifest = { id, version: pkg.version, commit, builtAt: new Date().toISOString(), node: version }
writeFileSync('dist/version.json', JSON.stringify(manifest, null, 2) + '\n')
mkdirSync('releases', { recursive: true })
const server = git('ls-files', 'server').split('\n').filter(path => path.endsWith('.ts'))
execFileSync('tar', [
  ...(process.platform === 'darwin' ? ['--no-xattrs', '--no-mac-metadata'] : []),
  '-czf', file, 'dist', ...server, 'package.json', 'package-lock.json', 'deploy/activate.sh'
], { env: { ...process.env, COPYFILE_DISABLE: '1' } })
const sha = createHash('sha256').update(readFileSync(file)).digest('hex')
writeFileSync(file + '.sha256', sha + '  ' + archive + '\n')
console.log(file, sha)

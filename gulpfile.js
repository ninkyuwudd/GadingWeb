import csso from 'gulp-csso';
import debug from 'gulp-debug';
import gulpless from 'gulp-less';
import postcss from 'gulp-postcss';
import autoprefixer from 'autoprefixer';
import NpmImportPlugin from 'less-plugin-npm-import';
import { src, task, dest, watch, series } from 'gulp';

task('theme', function () {
  const plugins = [autoprefixer()];

  return src('src/assets/less/*.less')
    .pipe(debug({ title: 'Less files:' }))
    .pipe(
      gulpless({
        javascriptEnabled: true,
        plugins: [new NpmImportPlugin({ prefix: '~' })],
      })
    )
    .pipe(postcss(plugins))
    .pipe(
      csso({
        debug: true,
      })
    )
    .pipe(dest('./public/css'));
});

task('less', () => {
  return src('src/assets/less/index.less')
    .pipe(
      gulpless({
        javascriptEnabled: true,
        plugins: [new NpmImportPlugin({ prefix: '~' })],
      })
    )
    .pipe(postcss([autoprefixer()]))
    .pipe(dest('./src'));
});

task('watch', function () {
  return watch('src/assets/less/**/*.less', series('theme', 'less'));
});

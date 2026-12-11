import pathlib
src = pathlib.Path(__file__).parent / 'src'
r = lambda n: (src / n).read_text(encoding='utf-8')
out = ('<!doctype html>\n<html lang="en">\n<head>\n' + r('head.html')
       + '\n<style>\n' + r('style.css') + '\n</style>\n</head>\n<body>\n' + r('body.html')
       + '\n<script src="https://cdn.jsdelivr.net/npm/lucide@0.344.0/dist/umd/lucide.min.js"></script>\n'
       + '<script>\n' + r('art.js') + '\n' + r('data.js') + '\n' + r('app.js') + '</script>\n</body>\n</html>\n')
p = pathlib.Path(__file__).parent / 'index.html'
p.write_text(out, encoding='utf-8', newline='\n')
print(p, len(out))

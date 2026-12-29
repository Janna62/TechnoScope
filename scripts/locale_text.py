import re
pattern=re.compile(r'[а-яёА-ЯЁ]+(?:[ .,!?%«»/:—·–0-9-]+[а-яёА-ЯЁ]+)*')
def translate(s,words):
 return pattern.sub(lambda m:words.get(m[0],m[0]),s).replace('ru-RU','en-US').replace('/^ru/i','/^en/i')

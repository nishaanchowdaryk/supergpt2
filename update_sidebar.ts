import fs from 'fs';

const htmlFiles = fs.readdirSync('.').filter(file => file.endsWith('.html'));

const newLink = `                        </a>
                        <a href="phd-gpt.html" class="sidebar-link flex items-center h-[32px] px-3 pl-8 gap-2 text-secondary hover:bg-[#F1EFEc] hover:text-primary rounded-[6px] transition-all group">
                            <span class="text-[14px]">🎓</span> 
                            <span class="text-[12px] font-medium flex-1">PhD Assistant</span>
                            <span class="text-[9px] font-bold bg-[#F5E6DF] text-[#D97757] px-1.5 py-0.5 rounded uppercase tracking-wider">Featured</span>`;

for (const file of htmlFiles) {
    let content = fs.readFileSync(file, 'utf-8');
    
    const target1 = '<span class="text-[13px] font-medium">Super GPTs</span>\n                        </a>';
    const target2 = '<span class="text-[13px] font-bold">Super GPTs</span>\n                        </a>';
    
    if (content.includes(target1)) {
        content = content.replace(target1, '<span class="text-[13px] font-medium">Super GPTs</span>\n' + newLink);
        fs.writeFileSync(file, content);
        console.log(`Updated ${file}`);
    } else if (content.includes(target2)) {
        content = content.replace(target2, '<span class="text-[13px] font-bold">Super GPTs</span>\n' + newLink);
        fs.writeFileSync(file, content);
        console.log(`Updated ${file}`);
    }
}

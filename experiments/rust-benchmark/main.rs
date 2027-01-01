use std::{env, fs, hint::black_box, time::Instant, fmt::Write};
#[derive(Debug)] struct Lesson { id: String, tier: u8 }
#[derive(Debug)] struct Course { language: String, lessons: Vec<Lesson> }
#[derive(Debug)] struct Progress { skill: u8, lessons: Vec<String>, quizzes: Vec<String> }
fn parse(input: &str) -> (Vec<Course>,Vec<Progress>) {
    let mut courses:Vec<Course>=vec![]; let mut users=vec![];
    fn ids(s:&str)->Vec<String>{if s.is_empty(){vec![]}else{s.split(',').map(str::to_owned).collect()}}
    for line in input.lines() {
        let f:Vec<_>=line.split('\t').collect();
        match f[0] {
            "L" => {
                assert_eq!(f.len(),4);
                let index=match courses.iter().position(|c|c.language==f[1]) {Some(i)=>i,None=>{courses.push(Course{language:f[1].into(),lessons:vec![]});courses.len()-1}};
                courses[index].lessons.push(Lesson{id:f[2].into(),tier:f[3].parse().unwrap()});
            },
            "P" => {assert_eq!(f.len(),5);assert_eq!(f[1].parse::<usize>().unwrap(),users.len());users.push(Progress{skill:f[2].parse().unwrap(),lessons:ids(f[3]),quizzes:ids(f[4])});},
            _ => panic!("Bad fixture row")
        }
    }
    (courses,users)
}
fn complete(p:&Progress,c:&Course,l:&Lesson)->bool{
    let key=format!("course:{}:lesson:{}",c.language,l.id);
    p.lessons.contains(&key) && p.quizzes.contains(&key)
}
fn workload(courses:&[Course],users:&[Progress])->String{
    let mut result=String::new();
    for (u,p) in users.iter().enumerate(){for c in courses {
        // Match the existing algorithm's separate passes and linear membership,
        // rather than silently improving its complexity (e.g. a HashSet).
        let completed=c.lessons.iter().filter(|l|complete(p,c,l)).count();
        let final_passed=p.lessons.contains(&format!("course:{}:capstone",c.language));
        let next=c.lessons.iter().find(|l|!complete(p,c,l));
        let unfinished:Vec<_>=c.lessons.iter().filter(|l|!complete(p,c,l)).collect();
        let recommend=unfinished.iter().find(|l|l.tier>=p.skill).copied().or_else(||unfinished.first().copied());
        writeln!(&mut result,"{}\t{}\t{}\t{}\t{}\t{}\t{}\t{}",u,c.language,completed,c.lessons.len(),u8::from(final_passed),u8::from(completed==c.lessons.len()&&final_passed),next.map_or("-",|l|l.id.as_str()),recommend.map_or("-",|l|l.id.as_str())).unwrap();
    }}
    result
}
fn hash(text:&str,mut h:u32)->u32{for n in text.encode_utf16(){h=(h^u32::from(n)).wrapping_mul(16777619);}h}
fn main(){
    let args:Vec<_>=env::args().collect();assert_eq!(args.len(),4,"usage: binary fixture.tsv expected.tsv actual.tsv");
    let (courses,users)=parse(&fs::read_to_string(&args[1]).unwrap());
    let expected=fs::read_to_string(&args[2]).unwrap();let actual=workload(&courses,&users);
    fs::write(&args[3],&actual).unwrap();assert_eq!(actual,expected,"Rust/TypeScript outputs differ");
    let mut checksum=0;
    for _ in 0..3 {checksum=hash(&black_box(workload(&courses,&users)),2166136261);}
    let mut ms=vec![];
    for _ in 0..9{
        let start=Instant::now();let mut acc=2166136261;
        for _ in 0..8{acc=hash(&black_box(workload(black_box(&courses),black_box(&users))),acc);}
        ms.push(start.elapsed().as_secs_f64()*1000.);checksum=acc;
    }
    let mut sorted=ms.clone();sorted.sort_by(|a,b|a.total_cmp(b));
    println!("{{\"implementation\":\"Rust release\",\"iterations\":8,\"warmup\":3,\"samples\":9,\"ms\":{:?},\"median_ms\":{},\"checksum\":{}}}",ms,sorted[4],checksum);
}

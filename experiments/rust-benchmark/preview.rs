// Browser WebAssembly core. No allocator/DOM/runtime dependencies; JS supplies
// masks derived from public course IDs and synthetic local learner interactions.
fn all(n:u32)->u32 { if n==0 {0} else if n>=32 {u32::MAX} else {(1u32<<n)-1} }
fn first(mask:u32)->i32 {if mask==0 {-1} else {mask.trailing_zeros() as i32}}
#[no_mangle] pub extern "C" fn completed_count(n:u32, lessons:u32, quiz:u32)->u32 {(all(n)&lessons&quiz).count_ones()}
#[no_mangle] pub extern "C" fn course_complete(n:u32,lessons:u32,quiz:u32,final_passed:u32)->u32 {
    ((completed_count(n,lessons,quiz)==n) && final_passed!=0) as u32
}
#[no_mangle] pub extern "C" fn next_lesson(n:u32,lessons:u32,quiz:u32)->i32 {
    first(all(n)&!(lessons&quiz))
}
#[no_mangle] pub extern "C" fn recommend(n:u32,lessons:u32,quiz:u32,skill:u32,industry:u32,advanced:u32)->i32 {
    let unfinished=all(n)&!(lessons&quiz);
    let eligible=match skill {1=>industry|advanced,2=>advanced,_=>all(n)};
    let preferred=first(unfinished&eligible);
    if preferred>=0 {preferred} else {first(unfinished)}
}

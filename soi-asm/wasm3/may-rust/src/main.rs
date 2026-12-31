// @_x · Copyright 2026 Lê Nguyễn Tuệ Nhi · SPDX-License-Identifier: Apache-2.0
// may3 <máy> <thư mục> [từ tệp thứ]: wasmtime với các đề nghị mới. Mỗi .wasm một dòng: tên, k0..k7, m ("T" là bẫy hay ngoại lệ lọt ra).
use std::io::Write;
use wasmtime::*;
const NAMES: [&str; 9] = ["k0", "k1", "k2", "k3", "k4", "k5", "k6", "k7", "m"];
fn main() -> Result<()> {
    let a: Vec<String> = std::env::args().collect();
    let mut c = Config::new();
    c.wasm_gc(true).wasm_function_references(true).wasm_exceptions(true).wasm_tail_call(true).wasm_memory64(true).wasm_multi_memory(true).wasm_wide_arithmetic(true).wasm_extended_const(true);
    for w in a[1].split('-') {
        match w {
            "opt" => { c.cranelift_opt_level(OptLevel::Speed); }
            "none" => { c.cranelift_opt_level(OptLevel::None); }
            "winch" => { c.strategy(Strategy::Winch); }
            "pulley" => { c.target("pulley64")?; }
            "drc" => { c.collector(Collector::DeferredReferenceCounting); }
            "null" => { c.collector(Collector::Null); }
            "copy" => { c.collector(Collector::Copying); }
            "it" => { c.gc_heap_reservation(1 << 16).gc_heap_reservation_for_growth(0).gc_heap_guard_size(0); }
            _ => panic!("máy? {w}"),
        }
    }
    let e = Engine::new(&c)?;
    let skip: usize = a.get(3).map(|x| x.parse().unwrap()).unwrap_or(0);
    let mut fs: Vec<_> = std::fs::read_dir(&a[2])?.map(|x| x.unwrap().path()).filter(|p| p.extension().is_some_and(|e| e == "wasm")).collect();
    fs.sort();
    for p in fs.iter().skip(skip) {
        print!("{}", p.file_stem().unwrap().to_str().unwrap());
        std::io::stdout().flush()?;
        let r = (|| -> Result<String> {
            let m = Module::new(&e, std::fs::read(p)?)?;
            let mut s = Store::new(&e, ());
            let i = Instance::new(&mut s, &m, &[])?;
            let mut o = String::new();
            for n in NAMES {
                o += " ";
                match i.get_typed_func::<(), i64>(&mut s, n) {
                    Err(_) => o += "-",
                    Ok(f) => match f.call(&mut s, ()) { Ok(v) => o += &format!("{:x}", v as u64), Err(x) => { if std::env::var("CHU").is_ok() { eprintln!("{n}: {x:?}"); } o += "T" } },
                }
            }
            Ok(o)
        })();
        match r { Ok(o) => println!("{o}"), Err(x) => println!(" LOI {}", format!("{x:#}").replace('\n', " ")) }
    }
    Ok(())
}
